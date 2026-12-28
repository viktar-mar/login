import { siteConfig } from "@/config/site";
import { authLinkRedirect } from "@/lib/auth/link-redirect";
import { safeNextPath } from "@/lib/navigation/safe-next";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export { authLinkHead as HEAD } from "@/lib/auth/link-redirect";

const invalidLink = "/login?error=invalid_link";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const codes = searchParams.getAll("code");

  if (searchParams.has("error") || searchParams.has("error_code")) {
    const recovery =
      searchParams.get("next") === "/update-password" ||
      searchParams.get("error_code") === "otp_expired";
    return authLinkRedirect(
      recovery ? invalidLink : "/login?error=oauth_failed",
    );
  }
  if (codes.length !== 1 || !codes[0].trim()) {
    return authLinkRedirect(invalidLink);
  }

  const nextValues = searchParams.getAll("next");
  const next = safeNextPath(
    nextValues.length === 1 ? nextValues[0] : undefined,
    siteConfig.afterLoginPath,
  );

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(
      codes[0],
    );

    if (error || !data.session || !data.user?.id) {
      return authLinkRedirect(invalidLink);
    }
  } catch {
    return authLinkRedirect(invalidLink);
  }

  return authLinkRedirect(next);
}
