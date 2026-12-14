import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import { hasUserSubject } from "./subject";

type ClaimsReader = {
  auth: Pick<SupabaseClient["auth"], "getClaims">;
};

export type VerifiedIdentity = {
  userId: string;
  email?: string;
};

export type VerifiedIdentityOptions = {
  requiredAuthMethod?: string;
};

// Share claims only within a render for the same client. Each call still
// checks its own required authentication method.
const readClaims = cache((client: ClaimsReader) => client.auth.getClaims());

export async function getVerifiedIdentity(
  supabase?: ClaimsReader,
  options: VerifiedIdentityOptions = {},
): Promise<VerifiedIdentity | null> {
  const client = supabase ?? (await createDefaultClaimsReader());
  const { data, error } = await readClaims(client);
  const claims = data?.claims;

  if (
    error ||
    !hasUserSubject(claims) ||
    (options.requiredAuthMethod &&
      !hasAuthMethod(claims.amr, options.requiredAuthMethod))
  ) {
    return null;
  }

  return {
    userId: claims.sub,
    ...(typeof claims.email === "string" ? { email: claims.email } : {}),
  };
}

function hasAuthMethod(amr: unknown, requiredMethod: string): boolean {
  return (
    Array.isArray(amr) &&
    amr.some(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        "method" in entry &&
        entry.method === requiredMethod,
    )
  );
}

async function createDefaultClaimsReader(): Promise<ClaimsReader> {
  const { createServerSupabaseClient } = await import("@/lib/supabase/server");
  return createServerSupabaseClient({ readOnly: true });
}
