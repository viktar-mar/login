import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { authConfig } from "@/config/auth";
import { siteConfig } from "@/config/site";
import { EmailForm } from "@/features/auth/components/email-form";
import { OAuthButtons } from "@/features/auth/components/oauth-buttons";
import { getDictionary, getRequestLocale } from "@/i18n/server";
import { getVerifiedIdentity } from "@/lib/auth/verified-identity";
import { safeNextPath } from "@/lib/navigation/safe-next";

export type EntryPageProps = {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
    confirmed?: string | string[];
  }>;
};

export async function getEntryContext({ searchParams }: EntryPageProps) {
  const [params, identity, locale] = await Promise.all([
    searchParams,
    getVerifiedIdentity().catch(() => null),
    getRequestLocale(),
  ]);
  const next = safeNextPath(
    typeof params.next === "string" ? params.next : undefined,
    siteConfig.afterLoginPath,
  );
  if (identity) redirect(next);

  return { params, next, dictionary: getDictionary(locale) };
}

export function EntryForm({
  mode,
  title,
  next,
  children,
}: {
  mode: "login" | "signup";
  title: string;
  next: string;
  children?: React.ReactNode;
}) {
  return (
    <AuthShell title={title}>
      <div className="space-y-5">
        {children}
        <OAuthButtons
          providers={authConfig.providers}
          emailEnabled={authConfig.emailEnabled}
          next={next}
        />
        {authConfig.emailEnabled && <EmailForm mode={mode} next={next} />}
      </div>
    </AuthShell>
  );
}
