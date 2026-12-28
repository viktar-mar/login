import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { JwtPayload } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { publicEnv } from "@/config/env";
import { siteConfig } from "@/config/site";
import { privateAuthResponse } from "@/lib/auth/private-response";
import { hasUserSubject } from "@/lib/auth/subject";
import { safeNextPath } from "@/lib/navigation/safe-next";
import { sessionCookieOptions, supabaseTransport } from "./options";

export type AuthRoute = "protected" | "anonymous-only" | "public";

type CookieWrite = {
  name: string;
  value: string;
  options: CookieOptions;
};

const protectedRoutes = ["/dashboard", "/profile", "/update-password"];
const anonymousOnlyRoutes = ["/login", "/signup", "/forgot-password"];

function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function classifyAuthRoute(pathname: string): AuthRoute {
  if (protectedRoutes.some((route) => matchesRoute(pathname, route))) {
    return "protected";
  }

  if (anonymousOnlyRoutes.some((route) => matchesRoute(pathname, route))) {
    return "anonymous-only";
  }

  return "public";
}

export function getAuthRedirect(
  request: NextRequest,
  claims: Partial<JwtPayload> | null | undefined,
): URL | null {
  const route = classifyAuthRoute(request.nextUrl.pathname);

  if (route === "protected" && !hasUserSubject(claims)) {
    const loginUrl = new URL("/login", publicEnv.siteUrl);
    const requestedPath = safeNextPath(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      siteConfig.afterLoginPath,
    );
    loginUrl.searchParams.set("next", requestedPath);
    return loginUrl;
  }

  if (route === "anonymous-only" && hasUserSubject(claims)) {
    const next = request.nextUrl.searchParams.getAll("next");
    const destination = new URL(
      safeNextPath(
        next.length === 1 ? next[0] : undefined,
        siteConfig.afterLoginPath,
      ),
      publicEnv.siteUrl,
    );
    return classifyAuthRoute(destination.pathname) === "anonymous-only"
      ? new URL(siteConfig.afterLoginPath, publicEnv.siteUrl)
      : destination;
  }

  return null;
}

function applySessionWrites(
  response: NextResponse,
  cookies: CookieWrite[],
  headers: Map<string, string>,
) {
  cookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  headers.forEach((value, name) => {
    response.headers.set(name, value);
  });
}

export async function updateSupabaseSession(
  request: NextRequest,
): Promise<NextResponse> {
  // The link handlers own their cookie lifecycle. A refresh here could replace
  // the callback's new session or mutate an unrelated visitor's session.
  const { pathname } = request.nextUrl;
  if (pathname === "/auth/confirm" || pathname === "/auth/callback") {
    return NextResponse.next();
  }

  const sessionCookies: CookieWrite[] = [];
  const sessionHeaders = new Map<string, string>();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    publicEnv.supabaseUrl,
    publicEnv.supabasePublishableKey,
    {
      global: supabaseTransport,
      cookieOptions: sessionCookieOptions,
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          sessionCookies.push(...cookiesToSet);
          Object.entries(headers).forEach(([name, value]) => {
            sessionHeaders.set(name, value);
          });

          response = NextResponse.next({ request });
          applySessionWrites(response, sessionCookies, sessionHeaders);
        },
      },
    },
  );

  const result = await supabase.auth.getClaims().catch(() => null);
  const redirectUrl = getAuthRedirect(
    request,
    result?.error ? null : result?.data?.claims,
  );

  if (!redirectUrl) {
    return classifyAuthRoute(request.nextUrl.pathname) === "public"
      ? response
      : privateAuthResponse(response);
  }

  const redirectResponse = NextResponse.redirect(
    redirectUrl,
    request.method === "GET" || request.method === "HEAD" ? 307 : 303,
  );
  applySessionWrites(redirectResponse, sessionCookies, sessionHeaders);
  return privateAuthResponse(redirectResponse);
}
