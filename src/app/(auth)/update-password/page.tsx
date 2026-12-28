import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { authConfig } from "@/config/auth";
import { AuthMessage } from "@/features/auth/components/auth-message";
import { EmailForm } from "@/features/auth/components/email-form";
import { getDictionary, getRequestLocale } from "@/i18n/server";
import { getVerifiedIdentity } from "@/lib/auth/verified-identity";

export async function generateMetadata() {
  return {
    title: getDictionary(await getRequestLocale()).passwordUpdate.title,
  };
}

export default async function UpdatePasswordPage() {
  if (!authConfig.emailEnabled) redirect("/login");
  const [identity, locale] = await Promise.all([
    getVerifiedIdentity(undefined, { requiredAuthMethod: "recovery" }).catch(
      () => null,
    ),
    getRequestLocale(),
  ]);
  const dictionary = getDictionary(locale);

  return (
    <AuthShell title={dictionary.passwordUpdate.title}>
      {identity ? (
        <EmailForm mode="update" />
      ) : (
        <AuthMessage state={{ status: "error", code: "invalid_link" }} />
      )}
    </AuthShell>
  );
}
