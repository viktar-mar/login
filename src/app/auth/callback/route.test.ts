import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createServerSupabaseClient } from "@/lib/supabase/server";

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(),
}));

let GET: typeof import("./route").GET;
let exchangeCodeForSession: ReturnType<typeof vi.fn>;

beforeAll(async () => {
  GET = (await import("./route")).GET;
});

beforeEach(() => {
  exchangeCodeForSession = vi.fn().mockResolvedValue({
    data: { session: { access_token: "secret" }, user: { id: "user-1" } },
    error: null,
  });
  vi.mocked(createServerSupabaseClient).mockResolvedValue({
    auth: { exchangeCodeForSession },
  } as unknown as SupabaseClient);
});

describe("GET /auth/callback", () => {
  it("does not claim success when the exchange returns no session", async () => {
    exchangeCodeForSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    const response = await GET(
      new Request("https://app.example/auth/callback?code=one-time-code"),
    );
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?error=invalid_link",
    );
  });

  it("handles a provider refusal separately and never forwards the error details", async () => {
    const response = await GET(
      new Request(
        "https://app.example/auth/callback?error=access_denied&error_description=private&code=ignored",
      ),
    );
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?error=oauth_failed",
    );
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  });

  it("exchanges one PKCE code and redirects to the safe continuation", async () => {
    const response = await GET(
      new Request(
        "https://attacker.example/auth/callback?code=one-time-code&next=%2Fprojects%3Fview%3Dactive&leak=raw",
      ),
    );

    expect(exchangeCodeForSession).toHaveBeenCalledOnce();
    expect(exchangeCodeForSession).toHaveBeenCalledWith("one-time-code");
    expect(response.headers.get("location")).toBe(
      "https://app.example/projects?view=active",
    );
    expect(response.headers.get("location")).not.toContain("code");
    expect(response.headers.get("location")).not.toContain("leak");
  });

  it.each(["https://attacker.example/steal", "//attacker.example/steal"])(
    "falls back to the dashboard for unsafe next value %s",
    async (next) => {
      const response = await GET(
        new Request(
          `https://request-host.example/auth/callback?code=one-time-code&next=${encodeURIComponent(next)}`,
        ),
      );

      expect(response.headers.get("location")).toBe(
        "https://app.example/dashboard",
      );
    },
  );

  it.each([
    "https://request-host.example/auth/callback",
    "https://request-host.example/auth/callback?error=access_denied&error_code=otp_expired",
    "https://request-host.example/auth/callback?error=access_denied&next=%2Fupdate-password",
    "https://request-host.example/auth/callback?code=%20",
    "https://request-host.example/auth/callback?code=",
    "https://request-host.example/auth/callback?code=first&code=second",
  ])("rejects a missing, empty, or repeated code: %s", async (url) => {
    const response = await GET(new Request(url));

    expect(exchangeCodeForSession).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?error=invalid_link",
    );
  });

  it("maps an exchange failure to invalid_link without exposing backend data", async () => {
    exchangeCodeForSession.mockResolvedValue({
      data: { session: null, user: null },
      error: { code: "bad_code_verifier", message: "raw backend message" },
    });

    const response = await GET(
      new Request(
        "https://request-host.example/auth/callback?code=secret-code&next=%2Fprivate&error_description=raw",
      ),
    );

    expect(response.headers.get("location")).toBe(
      "https://app.example/login?error=invalid_link",
    );
    expect(exchangeCodeForSession).toHaveBeenCalledOnce();
    expect(response.headers.get("location")).not.toContain("secret-code");
    expect(response.headers.get("location")).not.toContain("raw");
  });

  it.each(["success", "missing", "failure", "exception"])(
    "prevents caching of the %s callback response",
    async (outcome) => {
      if (outcome === "failure") {
        exchangeCodeForSession.mockResolvedValue({
          data: { session: null, user: null },
          error: { code: "bad_code_verifier" },
        });
      } else if (outcome === "exception") {
        exchangeCodeForSession.mockRejectedValue(new Error("private detail"));
      }
      const query = outcome === "missing" ? "" : "?code=one-time-code";
      const response = await GET(
        new Request(`https://app.example/auth/callback${query}`),
      );

      expect(response.headers.get("cache-control")).toBe(
        "private, no-cache, no-store, must-revalidate, max-age=0",
      );
      expect(response.headers.get("pragma")).toBe("no-cache");
      expect(response.headers.get("expires")).toBe("0");
    },
  );
});
