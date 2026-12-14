import { z } from "zod";

const providerSchema = z.enum([
  "google",
  "facebook",
  "apple",
  "github",
  "azure",
  "discord",
]);

const originSchema = z
  .string()
  .trim()
  .regex(
    /^https?:\/\/[^/?#\\@\s]+\/?$/i,
    "Expected an HTTP(S) origin without credentials or a path",
  )
  .pipe(z.url())
  .transform((value) => new URL(value).origin);

// Prevent accidentally bundling privileged credentials. Decoding a legacy key
// checks its format only. Supabase still authenticates every request.
function isPublicKey(key: string) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  const parts = key.split(".");
  if (
    parts.length !== 3 ||
    !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))
  )
    return false;
  try {
    const payload = atob(parts[1].replaceAll("-", "+").replaceAll("_", "/"));
    return JSON.parse(payload)?.role === "anon";
  } catch {
    return false;
  }
}

const rawPublicEnvSchema = z.object({
  supabaseUrl: originSchema,
  supabasePublishableKey: z
    .string()
    .trim()
    .refine(isPublicKey, "Expected a Supabase publishable or legacy anon key"),
  siteUrl: originSchema,
  authProviders: z.string(),
  emailAuth: z.enum(["true", "false"]),
  captchaProvider: z.enum(["none", "turnstile"]).default("none"),
  turnstileSiteKey: z.string().trim().default(""),
});

export type AuthProvider = z.infer<typeof providerSchema>;

export type PublicEnvInput = {
  supabaseUrl: string | undefined;
  supabasePublishableKey: string | undefined;
  siteUrl: string | undefined;
  authProviders: string | undefined;
  emailAuth: string | undefined;
  captchaProvider?: string;
  turnstileSiteKey?: string;
};

export type PublicEnv = {
  supabaseUrl: string;
  supabasePublishableKey: string;
  siteUrl: string;
  authProviders: AuthProvider[];
  emailAuth: boolean;
  captchaProvider: "none" | "turnstile";
  turnstileSiteKey: string;
};

export function parsePublicEnv(input: PublicEnvInput): PublicEnv {
  const env = rawPublicEnvSchema.parse(input);
  if (env.captchaProvider === "turnstile" && !env.turnstileSiteKey) {
    throw new Error("Turnstile site key is required when CAPTCHA is enabled");
  }
  const authProviders = env.authProviders
    .split(",")
    .map((provider) => provider.trim())
    .filter(Boolean)
    .map((provider) => {
      const parsedProvider = providerSchema.safeParse(provider);

      if (!parsedProvider.success) {
        throw new Error("Unknown authentication provider");
      }

      return parsedProvider.data;
    });
  const emailAuth = env.emailAuth === "true";

  if (!emailAuth && authProviders.length === 0) {
    throw new Error("At least one authentication method must be enabled");
  }

  return {
    supabaseUrl: env.supabaseUrl,
    supabasePublishableKey: env.supabasePublishableKey,
    siteUrl: env.siteUrl,
    authProviders: [...new Set(authProviders)],
    emailAuth,
    captchaProvider: env.captchaProvider,
    turnstileSiteKey: env.turnstileSiteKey,
  };
}
