import { createServerClient } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  classifyAuthRoute,
  getAuthRedirect,
  updateSupabaseSession,
} from "./proxy";

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(),
}));

vi.mock("@/config/env", () => ({
  publicEnv: {
    supabaseUrl: "https://project.example",
    siteUrl: "https://app.example",
    supabasePublishableKey: "sb_publishable_test_key",
  },
}));

type CookieWrite = {
  name: string;
  value: string;
  options: { httpOnly?: boolean; path?: string; sameSite?: "lax" };
};

type ProxyCookieAdapter = {
  getAll(): { name: string; value: string }[];
  setAll(cookies: CookieWrite[], headers: Record<string, string>): void;
};

const refreshedCookies: CookieWrite[] = [
  {
    name: "sb-access-token",
    value: "new-access-token",
    options: { httpOnly: true, path: "/", sameSite: "lax" },
  },
  {
    name: "sb-refresh-token",
    value: "new-refresh-token",
    options: { httpOnly: true, path: "/", sameSite: "lax" },
  },
];

function arrangeClaims(claims: { sub: string } | null, refresh = true) {
  vi.mocked(createServerClient).mockImplementation((_url, _key, options) => {
    const cookies = options.cookies as ProxyCookieAdapter;

    return {
      auth: {
        getClaims: async () => {
          if (refresh) {
            cookies.setAll(refreshedCookies, {
              "Cache-Control":
                "private, no-cache, no-store, must-revalidate, max-age=0",
              Expires: "0",
            });
          }

          return claims
            ? {
                data: {
                  claims,
                  header: { alg: "RS256", typ: "JWT" },
                  signature: new Uint8Array(),
                },
                error: null,
              }
            : { data: null, error: null };
        },
        getSession: async () => {
          throw new Error("getSession must not be used for identity");
        },
      },
    } as never;
  });
}

describe("classifyAuthRoute", () => {
  it.each([
    ["/dashboard", "protected"],
    ["/dashboard/activity", "protected"],
    ["/profile/settings", "protected"],
    ["/update-password", "protected"],
    ["/login", "anonymous-only"],
    ["/signup", "anonymous-only"],
    ["/forgot-password", "anonymous-only"],
    ["/auth/callback", "public"],
    ["/", "public"],
    ["/dashboard-preview", "public"],
  ] as const)("classifies %s as %s", (pathname, expected) => {
    expect(classifyAuthRoute(pathname)).toBe(expected);
  });
});

describe("getAuthRedirect", () => {
  it.each([
    ["/profile", null, "/login?next=%2Fprofile"],
    ["/login?next=/profile", { sub: "member" }, "/profile"],
  ] as const)("uses the canonical origin for %s", (path, claims, target) => {
    const request = new NextRequest("http://internal.example" + path);
    expect(getAuthRedirect(request, claims)?.href).toBe(
      "https://app.example" + target,
    );
  });

  it.each(["/login", "/signup"])(
    "honors the same safe continuation on %s as the page",
    (path) => {
      const request = new NextRequest(
        "https://app.example" + path + "?next=%2Fprofile%3Ftab%3Dname",
      );
      expect(getAuthRedirect(request, { sub: "user-123" })?.href).toBe(
        "https://app.example/profile?tab=name",
      );
    },
  );

  it.each([
    "?next=%2F%2Fother.example",
    "?next=/profile&next=/other",
    "?next=/login",
    "?next=/signup",
  ])("avoids ambiguous or looping continuations %s", (query) => {
    expect(
      getAuthRedirect(new NextRequest("https://app.example/login" + query), {
        sub: "user-123",
      })?.pathname,
    ).toBe("/dashboard");
  });

  it("sends anonymous protected requests to login with a local continuation", () => {
    const request = new NextRequest("https://app.example/dashboard");

    expect(getAuthRedirect(request, null)?.href).toBe(
      "https://app.example/login?next=%2Fdashboard",
    );
  });

  it("sends authenticated login requests to the configured landing page", () => {
    const request = new NextRequest("https://app.example/login");

    expect(getAuthRedirect(request, { sub: "user-123" })?.href).toBe(
      "https://app.example/dashboard",
    );
  });

  it("does not grant access to signed anonymous Supabase sessions", () => {
    const request = new NextRequest("https://app.example/dashboard");
    expect(
      getAuthRedirect(request, { sub: "guest", is_anonymous: true })?.pathname,
    ).toBe("/login");
  });

  it("does not redirect public requests", () => {
    const request = new NextRequest("https://app.example/auth/callback");

    expect(getAuthRedirect(request, null)).toBeNull();
  });
});

describe("updateSupabaseSession", () => {
  it("denies a protected request if the verifier throws without leaking details", async () => {
    vi.mocked(createServerClient).mockReturnValue({
      auth: {
        getClaims: async () => {
          throw new Error("verifier offline");
        },
      },
    } as never);
    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/profile"),
    );
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?next=%2Fprofile",
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it.each(["/auth/confirm", "/auth/callback"])(
    "does not refresh an unrelated session before %s",
    async (path) => {
      arrangeClaims({ sub: "existing" });
      const response = await updateSupabaseSession(
        new NextRequest("https://app.example" + path),
      );
      expect(response.cookies.getAll().length).toBe(0);
      expect(response.headers.get("location")).toBeNull();
    },
  );

  it("requests secure cookies when refreshing an HTTPS session", async () => {
    arrangeClaims({ sub: "member" });
    await updateSupabaseSession(new NextRequest("https://app.example/profile"));
    expect(
      vi.mocked(createServerClient).mock.calls[0][2].cookieOptions?.secure,
    ).toBe(true);
  });

  it("never replays a protected POST as a POST to the login form", async () => {
    arrangeClaims(null, false);
    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/profile", { method: "POST" }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?next=%2Fprofile",
    );
  });

  it("fails closed when the verifier returns both claims and an error", async () => {
    vi.mocked(createServerClient).mockReturnValue({
      auth: {
        getClaims: async () => ({
          data: { claims: { sub: "user" } },
          error: new Error(),
        }),
      },
    } as never);
    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/dashboard"),
    );
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?next=%2Fdashboard",
    );
  });

  beforeEach(() => {
    vi.mocked(createServerClient).mockReset();
  });

  it.each([
    ["/dashboard", null, "/login?next=%2Fdashboard"],
    ["/profile", { sub: "user-123" }, null],
    ["/update-password", null, "/login?next=%2Fupdate-password"],
    ["/login", null, null],
    ["/signup", { sub: "user-123" }, "/dashboard"],
    ["/forgot-password", null, null],
  ] as const)(
    "prevents caching of %s even without a token refresh",
    async (path, claims, redirect) => {
      arrangeClaims(claims, false);
      const response = await updateSupabaseSession(
        new NextRequest(`https://app.example${path}`),
      );

      expect(response.headers.get("location")).toBe(
        redirect ? `https://app.example${redirect}` : null,
      );
      expect(response.headers.get("cache-control")).toBe(
        "private, no-cache, no-store, must-revalidate, max-age=0",
      );
      expect(response.headers.get("pragma")).toBe("no-cache");
      expect(response.headers.get("expires")).toBe("0");
      expect(response.cookies.getAll()).toEqual([]);
    },
  );

  it("does not disable caching of public pages without a session refresh", async () => {
    arrangeClaims(null, false);
    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/"),
    );
    expect(response.headers.get("cache-control")).toBeNull();
  });

  it("keeps every refreshed cookie and cache header on pass-through responses", async () => {
    arrangeClaims({ sub: "user-123" });

    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/dashboard", {
        headers: { cookie: "existing=value" },
      }),
    );

    expect(response.headers.get("location")).toBeNull();
    expect(
      response.cookies.getAll().map(({ name, value }) => ({ name, value })),
    ).toEqual([
      { name: "sb-access-token", value: "new-access-token" },
      { name: "sb-refresh-token", value: "new-refresh-token" },
    ]);
    expect(response.headers.get("cache-control")).toBe(
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
    expect(response.headers.get("expires")).toBe("0");
  });

  it("keeps every refreshed cookie and cache header on redirect responses", async () => {
    arrangeClaims(null);

    const response = await updateSupabaseSession(
      new NextRequest("https://app.example/dashboard"),
    );

    expect(response.headers.get("location")).toBe(
      "https://app.example/login?next=%2Fdashboard",
    );
    expect(
      response.cookies.getAll().map(({ name, value }) => ({ name, value })),
    ).toEqual([
      { name: "sb-access-token", value: "new-access-token" },
      { name: "sb-refresh-token", value: "new-refresh-token" },
    ]);
    expect(response.headers.get("cache-control")).toBe(
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
    expect(response.headers.get("expires")).toBe("0");
  });
});
