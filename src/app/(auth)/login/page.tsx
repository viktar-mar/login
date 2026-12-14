import { Alert, AlertDescription } from "@/components/ui/alert";
import { authConfig } from "@/config/auth";
import { getDictionary, getRequestLocale } from "@/i18n/server";
import { EntryForm, getEntryContext, type EntryPageProps } from "../entry";

export async function generateMetadata() {
  return { title: getDictionary(await getRequestLocale()).auth.signIn };
}

export default async function LoginPage(props: EntryPageProps) {
  const { params, next, dictionary } = await getEntryContext(props);
  const error =
    params.error === "invalid_link"
      ? dictionary.errors.authLinkInvalid
      : params.error === "oauth_failed"
        ? dictionary.errors.oauthFailed
        : null;

  return (
    <EntryForm mode="login" title={dictionary.auth.signIn} next={next}>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : authConfig.emailEnabled && params.confirmed === "email" ? (
        <Alert role="status">
          <AlertDescription>
            {dictionary.emailConfirmation.success}
          </AlertDescription>
        </Alert>
      ) : null}
    </EntryForm>
  );
}
