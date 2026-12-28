import { cache } from "react";
import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getVerifiedIdentity } from "@/lib/auth/verified-identity";
import { safeNextPath } from "@/lib/navigation/safe-next";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const getRenderClient = cache(() =>
  createServerSupabaseClient({ readOnly: true }),
);

export async function requireUser(nextPath?: string) {
  const supabase = await getRenderClient();
  const identity = await getVerifiedIdentity(supabase).catch(() => null);

  if (!identity) {
    const next = safeNextPath(nextPath, siteConfig.afterLoginPath);
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return { supabase, ...identity };
}
