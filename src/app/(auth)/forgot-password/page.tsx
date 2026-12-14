import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { authConfig } from "@/config/auth";
import { EmailForm } from "@/features/auth/components/email-form";
import { getDictionary, getRequestLocale } from "@/i18n/server";

export async function generateMetadata() {
  return {
    title: getDictionary(await getRequestLocale()).passwordRecovery.title,
  };
}

export default async function ForgotPasswordPage() {
  if (!authConfig.emailEnabled) redirect("/login");
  const dictionary = getDictionary(await getRequestLocale());

  return (
    <AuthShell
      title={dictionary.passwordRecovery.title}
      description={dictionary.passwordRecovery.message}
      footer={
        <Link className="underline underline-offset-4" href="/login">
          {dictionary.auth.signIn}
        </Link>
      }
    >
      <EmailForm mode="forgot" />
    </AuthShell>
  );
}
