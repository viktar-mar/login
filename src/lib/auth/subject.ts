import type { JwtPayload } from "@supabase/supabase-js";

// A signed Supabase guest session also has a subject and the authenticated role.
export function hasUserSubject(
  claims: Partial<JwtPayload> | null | undefined,
): claims is Partial<JwtPayload> & { sub: string } {
  return (
    typeof claims?.sub === "string" &&
    claims.sub.trim().length > 0 &&
    (claims.is_anonymous === undefined || claims.is_anonymous === false)
  );
}
