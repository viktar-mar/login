import { getDictionary, getRequestLocale } from "@/i18n/server";
import { EntryForm, getEntryContext, type EntryPageProps } from "../entry";

export async function generateMetadata() {
  return { title: getDictionary(await getRequestLocale()).signup.title };
}

export default async function SignupPage(props: EntryPageProps) {
  const { next, dictionary } = await getEntryContext(props);

  return (
    <EntryForm mode="signup" title={dictionary.signup.title} next={next} />
  );
}
