import "@testing-library/jest-dom/vitest";

// Never inherit a developer's real project, OAuth flags or CAPTCHA settings.
// Individual suites can override the parts they want to exercise.
Object.assign(process.env, {
  NEXT_PUBLIC_SUPABASE_URL: "https://project.example",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key",
  NEXT_PUBLIC_SITE_URL: "https://app.example",
  NEXT_PUBLIC_AUTH_PROVIDERS: "google,github",
  NEXT_PUBLIC_ENABLE_EMAIL_AUTH: "true",
  NEXT_PUBLIC_CAPTCHA_PROVIDER: "none",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
});
