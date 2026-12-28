import { createClient } from "@supabase/supabase-js";
import { authConfig } from "@/config/auth";
import { publicEnv } from "@/config/env";
import { authLinkRedirect } from "@/lib/auth/link-redirect";
import { supabaseTransport } from "@/lib/supabase/options";

export { authLinkHead as HEAD } from "@/lib/auth/link-redirect";

// Recovery uses the PKCE callback so its verified session retains recovery AMR.
const invalidLink = "/login?error=invalid_link";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const tokenHashes = searchParams.getAll("token_hash");
  const types = searchParams.getAll("type");
  const tokenHash = tokenHashes[0];
  const type = types[0];

  if (
    !authConfig.emailEnabled ||
    tokenHashes.length !== 1 ||
    !tokenHash.trim() ||
    types.length !== 1 ||
    type !== "email"
  ) {
    return authLinkRedirect(invalidLink);
  }

  try {
    // A confirmation link is a bearer credential, not proof that this browser
    // owns the account. Never install its session or read the visitor's cookies.
    const supabase = createClient(
      publicEnv.supabaseUrl,
      publicEnv.supabasePublishableKey,
      {
        global: supabaseTransport,
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error || !data.user?.id) {
      return authLinkRedirect(invalidLink);
    }
  } catch {
    return authLinkRedirect(invalidLink);
  }

  return authLinkRedirect("/login?confirmed=email");
}
