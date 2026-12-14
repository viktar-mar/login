# Generic Supabase Auth Starter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable, production-conscious Next.js starter for Supabase email/password and configurable social authentication.

**Architecture:** A Next.js App Router application owns its UI and delegates authentication to a small `@supabase/ssr` adapter. Server actions implement auth mutations, route handlers complete OAuth and email-token exchanges, protected server components verify claims again, and PostgreSQL RLS remains the final data boundary.

**Tech Stack:** Node.js 24, npm, Next.js 16+, React 19+, TypeScript, Tailwind CSS 4, Supabase Auth/PostgreSQL, Zod, next-themes, Vitest, Testing Library, pgTAP, Playwright, and GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-09-12-generic-supabase-auth-starter-design.md`

## Continuation Checkpoint — 2026-10-10

- Live sign-in testing with external providers is deferred at the user's request. Continue independent verification without creating provider accounts or changing their settings.
- The user does not want Git, commit, or push operations at this stage; this overrides the Git-related steps below.
- Fresh verification: formatting, ESLint, and TypeScript checks passed. All 207 Vitest tests across 28 files passed with `npm run test:run -- --maxWorkers=1`.
- The first parallel test run hit five timeouts on a heavily loaded machine; both the focused sequential rerun and the full sequential suite passed without changing test timeouts.
- `npm run build:webpack` passed. The default Turbopack build remains blocked by an environment process/port permission error, including on retry; the Webpack result does not establish that the default build passes.
- Added `supabase/.temp/` to `.prettierignore` so generated Supabase CLI state is excluded from formatting checks; confirmed the exclusion with the Prettier API before and after the fix.
- Browser E2E and database RLS suites were not run at this checkpoint: the local Supabase stack is not running. Kids Control and unrelated Docker containers were left unchanged.
- Next independent steps: browser and database verification against an isolated local Supabase stack, then verification of the documented new-site adoption and customization workflow. Real external-provider sign-in remains deferred.

### Local verification completed — 2026-10-10

- Started only the `generic-supabase-auth-starter` local stack, excluding optional logging services. Existing local volumes/data were preserved; no database reset or hosted write was performed.
- `npm run test:db -- --local`: all 38 pgTAP assertions passed, covering profile creation, grants, protected columns, anonymous isolation, and owner/cross-user RLS.
- `npm run test:e2e -- --project=chromium`: all 12 browser tests passed. Added coverage for anonymous profile/recovery access, 320px form layout, profile persistence after reload, and rejection of the reset form for an ordinary non-recovery session. Email signup, confirmation, logout/login, PKCE recovery, old-password rejection, locale/theme persistence, provider-button configuration, and callback failures also passed.
- The first runs exposed an ambiguous link selector and a mismatched expected alert in the new tests; corrected the tests after checking the existing UI. No application-code changes were needed.
- Final formatting, ESLint, TypeScript, and 207 unit/component tests passed after the test edits. Supplemental Webpack production build passed with inert public CI settings; the standard Turbopack production build still fails with the environment process/port permission error.
- An independent read-only review found no issues in the new browser assertions. This was not an audit of hosted behavior, real OAuth sign-ins, or comprehensive mobile accessibility.
- Deleted exactly four temporary local Auth users/profiles created by these runs; confirmed the pre-existing local test account remained. Stopped only this project's test stack with backups enabled; Docker volumes and unrelated containers were retained.
- Verified that all 14 documented npm scripts exist, checked the public-only environment template, and reviewed the auth boundaries. A fresh-copy new-site adoption/customization rehearsal remains a separate next step; live provider authentication is still deferred.

### Reusable-template hardening completed — 2026-10-10

- Approved scope: configurable home branding and shared color tokens, optional languages, a central dictionary registry with a derived locale type, safe dependency updates, adoption instructions, and regression verification. No Git operations or hosted Supabase changes were authorized or performed.
- Home branding now uses `siteConfig.name`/`siteConfig.logo`, and home/auth controls share light/dark CSS tokens. The locale switcher renders only enabled languages in configuration order; unknown or disabled action inputs cannot change the locale cookie. Request-language matching supports regional/intermediate subtags and falls back to an enabled language.
- Followed test-first implementation: observed failures for branding, disabled languages, third-language registry resolution, disabled defaults, regional casing, and intermediate-subtag fallback before implementing their fixes.
- Updated the locked toolchain, including Next.js 16.3.8, and removed unused lint/alias dependencies. Clean `npm ci` passed. Node engines, lockfile metadata, and README now agree on Node 24.15+ within 24.x, or Node 26+; strict engine validation passed on Node 24.21.0.
- All 227 unit/component tests across 30 files passed sequentially. Formatting, ESLint, and TypeScript checks passed. All 38 local database/RLS assertions passed.
- All 13 Chromium scenarios passed against the development server and again against the Webpack production build, including the complete local email/password lifecycle and custom palette coverage.
- A separate clean adopter copy passed three Chromium checks for its own brand/logo/metadata, English-only configuration, and custom light/dark colors. Registering a test French dictionary and enabling it passed typechecking and two more browser checks for selection, navigation/reload persistence, and `fr-CA` browser preference. The French fixture is not shipped in the starter.
- The browser-preference rehearsal initially failed because Chromium actually sent `en-US` instead of the manually set header; request-header instrumentation established the cause. Setting the browser context's locale fixed the test without application changes.
- Webpack production compilation passed after the final source changes. The default Turbopack production build still fails with the environment process/port permission error, including an escalated retry; neither CI nor a successful default build is claimed.
- Final `npm audit --omit=dev` reported zero vulnerabilities. Full audit reported four high-severity entries in the same development-only Next ESLint plugin / fast-glob / micromatch / braces chain; the offered fix is a major tooling downgrade, not a compatible upstream update. The exception and release-time recheck are documented in README.
- An independent read-only review found no remaining critical, important, or minor issues in the scoped changes after its findings were resolved. This does not establish live OAuth behavior or constitute a comprehensive security audit.
- Deleted exactly the two new local browser-test Auth users and verified that their profiles were removed by the existing cascade. The pre-existing account remained. Stopped only this project's local stack with backups enabled; all three project volumes were retained, and all 17 other containers running immediately before the stop were still running afterward. `.env.local` was unchanged.
- Google/Facebook/Apple and other live provider sign-ins, hosted SMTP configuration, and deployment remain intentionally deferred.

## Hosted staging verification — 2026-10-16

- Staging is deployed at `https://login-staging.vercel.app` and uses the separate hosted Supabase project `login-staging` (`yejedufmnagayeyrnlnu`), not Kids Control. At this checkpoint, email/password was enabled and all OAuth buttons were disabled. Google was subsequently enabled and verified in the [2026-10-19 checkpoint](#google-oauth-verified-and-provider-support-pending--2026-10-19).
- Custom Resend SMTP and the application-compatible signup confirmation template were configured during deployment. The current `onboarding@resend.dev` sender is for testing with the Resend account email only; a verified sending domain is still needed for other recipients.
- The user completed real signup/email confirmation, logout/password login, and password recovery. The user explicitly verified that the old password was rejected and the new password allowed login. These credential-entry steps were performed by the user, not by automated browser tests.
- Hosted profile verification passed through the authenticated browser: a temporary display name was saved, confirmed in the hosted database, and retained after a full page reload. The original nullable name was then restored with a conditional, single-profile cleanup query; the avatar remained unchanged. Restoration was verified in both the database and the browser. This is not a hosted cross-user RLS test.
- After signing out through the application, direct visits to `/dashboard` and `/profile` redirected to `/login?next=%2Fdashboard` and `/login?next=%2Fprofile`, respectively. The personal Chrome session is intentionally left signed out.
- English/Russian switching was exercised on staging. Russian survived reload and navigation between login, signup, and password recovery. The three public email forms fit a 320-pixel Chrome viewport without horizontal scrolling; their input, select, and button bounds stayed within the viewport. This is a responsive smoke check, not a comprehensive accessibility audit.
- Theme colors switched successfully between light and dark, and the dark appearance survived reload. **Open UI defect:** after a reload or fresh navigation, the theme select can show `System` while the saved dark appearance is active. This was reproduced in both the in-app browser and ordinary Chrome. Changing the locale caused the select to display `Dark` again. Investigate the server/client initialization of `ThemeSwitcher` before claiming that the theme check fully passes; no application fix was made in this verification turn.
- Temporary viewport overrides were reset, English/system-theme preferences were restored in the test browsers, and the extra in-app test tab was closed. No passwords, authentication links, tokens, or SMTP credentials were read or added to repository files.
- Next: fix and regression-test the theme select's displayed value after reload, then redeploy and repeat that check. Real OAuth sign-ins, verified-domain email delivery to other users, and production-specific abuse-protection/rate-limit review remain separate release work. No local Supabase stack or Docker resource was started for this hosted verification.

### Theme hydration fix — 2026-10-16

- The theme defect above is closed by commit `1a33bc6750f0428383a390a5f88f705bedbd7fba`, pushed to `viktar-mar/login` on `main`. Only `ThemeSwitcher` and its tests were committed; this staging-verification log remains a local documentation update.
- The select now renders a disabled, localized placeholder on the server and during the initial client render, then displays the saved theme after mounting. Its label, options, and position in the header are preserved; no auth, database, environment, or dependency configuration changed.
- Regression tests first reproduced the stale `System` selection when hydrating saved `dark` and `light` values, then passed with the fix. All 231 unit tests passed with two workers. The initial default-parallel run timed out in `retains only the email after a recoverable login failure`; that unchanged test passed both in isolation and in the subsequent complete suite. Formatting, lint, typecheck, and local Webpack production build passed. Local Turbopack remained blocked by the process/port permission error even on an escalated retry.
- [GitHub CI run 38826421246](https://github.com/viktar-mar/login/actions/runs/38826421246) passed all gates, including the default Turbopack build. Vercel Git integration deployed the exact commit as `dpl_3TwPrnpb6Mmop5yq9hLrYyMqDif1`, with `READY` status and the canonical `https://login-staging.vercel.app` alias. Its `production` target belongs only to the isolated test project `login-staging`.
- On the updated canonical site, Chrome retained matching dropdown values and appearances for dark/light after reload, retained dark during login-to-signup navigation and signup reload, and retained the `System` selection after reload. The in-app browser independently retained Russian plus the `dark` selection and dark appearance after reload. Both header selects stayed inside a 320-pixel viewport with no horizontal overflow; a screenshot was saved outside the repository.
- Restored English/system preferences, reset the temporary viewport, and closed the extra test tab. No local Supabase or Docker resources were started. Next release work remains real OAuth sign-ins, a verified sending domain for other email recipients, and production-specific abuse protection/rate-limit review.

### Optional CAPTCHA and Vercel observation — 2026-10-16

- Commit `d2cfef5` added optional Cloudflare Turnstile protection; the starter defaults to CAPTCHA disabled. Staging was configured with the public widget key in Vercel and its matching secret only in Supabase. Earlier direct Auth checks rejected missing and invalid CAPTCHA tokens for login, signup, and recovery, and the user confirmed a successful real login after CAPTCHA. These earlier results are not new tests from the post-Firewall verification below.
- The owner published the project-scoped `Auth email actions - observe` rule in personal Vercel project `login-staging`. Fresh CLI checks confirmed Firewall enabled, exactly one active/valid rule, zero IP blocks, and no unpublished changes. The rule matches POST requests for the three email Server Actions by source-file/export name, not only page URLs or unstable generated action IDs.
- The rule counts combined requests by client IP in 60-second fixed windows, separately per Vercel region. Its threshold is 60 requests and its nested `rateLimit.action` is `log`, with no persistent duration, redirect, deny, challenge, or 429 action. This is observation, not enforced abuse prevention, and does not change the shared server IP or project-wide quotas seen by Supabase. No new privileged key, dependency, app setting, or application-code change was introduced.
- Post-publication browser smoke checks used one synthetic, non-existent address under `example.test`, with one submission per form after the real widget completed its check. Login returned `Incorrect email or password`; signup with deliberately different passwords returned `Passwords do not match` and cleared both password fields without creating an account; recovery returned the neutral `If an account exists, a recovery link has been sent` response. These checks do not establish delivery of a real email or a fresh successful real-account authentication/recovery lifecycle after Firewall publication. A fresh ordinary Chrome login was requested separately from the user; no credential entry was automated for their account.
- A bounded CDN request-log query confirmed exactly those three POST requests to `/login`, `/signup`, and `/forgot-password`, each with HTTP 200 and `wafAction: allow` on staging deployment `dpl_72fRcikkw4xSVFzAsf1rE5AW6YHE`. HTTP 200 is the Server Action transport status, not evidence of successful account authentication or creation. No request bodies, cookies, passwords, CAPTCHA tokens, real email addresses, or raw log files were added to Git.
- The user subsequently confirmed a fresh real Chrome login after CAPTCHA and successful dashboard access after Firewall publication. This positive-flow check was performed by the user without exposing credentials; it is not an automated credential test or proof of WAF bucket attribution. A new signup/recovery email round trip was not repeated.
- Local matcher verification passed 20 positive/negative cases, including both possible manifest path prefixes and exclusions for OAuth, sign-out, profile updates, recovery password updates, other modules, and misleading export suffixes. Local build metadata selected exactly `loginAction`, `signupAction`, and `forgotPasswordAction`; this is not proof of deployed WAF counter attribution.
- **Verification boundary at this historical checkpoint:** ordinary requests below the threshold need not produce rule exceedance logs. Available CDN request records expose HTTP metadata and `wafAction`, not the resolved Server Action name. An allowed request or empty rule-log view does not prove that this particular rate-limit bucket counted it. These smoke checks did not establish end-to-end WAF matching/exceedance, and no load test or live threshold reduction was performed at this stage. The counter gap was subsequently diagnosed and closed by the verified legacy-builder rollout below; enforcement remains out of scope.
- README now documents optional setup, exact staging/review commands, owner publication, traffic review, per-region/plan constraints, narrow rollback, and the above Supabase limitations. The existing hosted-verification notes were preserved and are being committed with this documentation update. Production work still includes a verified SMTP sending domain for other recipients, live OAuth credentials/tests when ready, and representative traffic review before considering enforcement.

### Verified legacy builder and staging WAF counter — 2026-10-16 UTC

- Comparative isolated deployments used the same repository commit, Next.js 16.3.8, Vercel build CLI 64.0.2, and Server Action matcher. The new adapter did not produce rule exceedance logs; the legacy builder selected by `NEXT_ENABLE_ADAPTER=0` did. Inspection of the tested builder packages found Server Action name route generation in the legacy path and a placeholder in the new adapter path. This establishes a compatibility gap in the tested build combination, not a claim that every current or future adapter version is affected.
- In the isolated legacy test, the unchanged matcher selected login, signup, and recovery together: with a test-only threshold of two requests per minute, the first two matching POSTs were allowed and the next three logged. GET and `updatePasswordAction` requests remained outside the rule. Synthetic validation stopped before real Auth/email operations. The temporary `login-waf-test` and `login-waf-legacy-test` cloud projects and their local copies were deleted and absence was verified; `login-staging` and unrelated projects were retained.
- With user authorization, set `NEXT_ENABLE_ADAPTER=0` as Vercel build configuration for Production and Preview of personal project `viktar-mar/login-staging`. No application code, Git commit, public auth variables, Supabase settings, or live WAF conditions/threshold/action changed during this rollout. The framework remained Next.js and the build remained Turbopack. The workaround is a project setting, not a generic starter default; it must be reverified after builder/framework upgrades.
- Rebuilt the existing `main` commit `87e7819c756b6c8922d267416f33cd6105358473` as deployment `dpl_nLZ2LFcTBEjothRiBTqTWWUXmnYz`, which reached `READY` and received the canonical `https://login-staging.vercel.app` alias. Build logs confirmed legacy tracing/function generation with Next.js 16.3.8 and CLI 64.0.2. The prior deployment `dpl_G3aDKEPgE8YyevtMzbVX1ya51fDZ` was preserved. No environment files or authentication secrets were downloaded into the repository.
- Post-deploy checks confirmed the expected staging Supabase project and public Turnstile configuration. All three email Server Actions rejected missing CAPTCHA with a `captchaToken` field error before client creation, and a direct Supabase password-login request without CAPTCHA returned HTTP 400 / `captcha_failed`. Anonymous `/dashboard` and `/profile` requests returned HTTP 307 to `/login`. A bounded scan from 22:45:00 to 22:49:56 UTC found zero runtime error/fatal records and zero HTTP 5xx records, with no additional pages of results.
- The user refreshed the updated site and explicitly confirmed real login after CAPTCHA and dashboard access. The user entered credentials privately in Chrome. Signup confirmation and password-recovery email round trips were not repeated on this rebuilt deployment; their earlier hosted results remain recorded above.
- With separate explicit user approval, ran exactly 61 synthetic `loginAction` POSTs from 22:56:01.002 to 22:56:11.904 UTC, all in edge region `cdg1`. Every response was HTTP 200 transport with `captcha_failed` and only a CAPTCHA field error. Application validation stopped before Supabase client creation: zero Auth requests, users created, or emails sent. No CAPTCHA token, real credentials, cookies, or request bodies were recorded in Git.
- A bounded CDN query returned all 61 records with no additional page: the first 60 had `wafAction: allow` and the 61st had `wafAction: log`. The rule-specific traffic counter increased from zero to one, attributed to `Auth email actions - observe` and `/login`. A fresh rule read confirmed the active/valid live rule still used a 60-request, 60-second fixed window keyed by IP, nested action `log`, and no draft or pending change. This closes end-to-end exceedance verification for staging login; the isolated test above separately covered combined signup/recovery matching and exclusions.
- **Remaining release boundaries:** WAF is observation only, not blocking, and counters are regional. Before public use, configure a verified SMTP sending domain for other recipients, test whichever real OAuth providers are enabled, and perform release-time Supabase Security Advisor/dependency review. Representative traffic review and an explicitly approved isolated enforcement test are required before considering blocking. These historical verification results do not constitute a comprehensive security audit or a new test run when this documentation is edited.

## Google OAuth verified and provider support pending — 2026-10-19

- The user created the Google Web OAuth client and saved its credentials directly in the staging Supabase Google provider. Google was confirmed enabled, while Apple and Facebook remained disabled. The provider callback is `https://yejedufmnagayeyrnlnu.supabase.co/auth/v1/callback`; the application returns to its canonical `/auth/callback` route with `next=%2Fdashboard`. No provider secret was read or added to the repository or Vercel public variables.
- Updated only `NEXT_PUBLIC_AUTH_PROVIDERS` from empty to `google` in the Production environment of personal Vercel project `viktar-mar/login-staging`. Confirmed the canonical site origin and staging Supabase URL. Email/password, Turnstile, and `NEXT_ENABLE_ADAPTER=0` were preserved; the build workaround still applies to Production and Preview. No application code, dependency, database, or WAF settings changed.
- Redeployed the existing `main` commit `0d099e00ad38d3f4ff957056d6507338c3906557` without the previous build cache. Deployment `dpl_EEN5wz39j3pkb5bkKmtkJBCxd2bq` reached `Ready` and received `https://login-staging.vercel.app`. Build logs showed Next.js 16.3.8, Vercel CLI 64.3.1, and legacy tracing/function generation.
- Browser checks confirmed the Google button alongside the email/password form and Turnstile. After signing out of the previous application session, the Google action reached Google's account chooser with the expected staging Supabase callback and application return URL. The user then completed account selection/consent privately and explicitly confirmed successful Google sign-in and protected dashboard access. This verifies the real staging Google OAuth round trip; it is not an automated credential test, a repeated Google logout/re-entry test, or a new email signup/recovery regression run.
- **Google release boundary:** the OAuth app remains External / Testing with configured test users. Public rollout still requires the appropriate production consent-screen configuration and any provider-required review. The historical Google Cloud account closure is not evidence of a current blocker for this successfully tested client, nor does this test establish that all Google Cloud account or billing issues are resolved.
- **Apple pending support:** the user has active Apple Developer Program membership but no App ID, Services ID, or signing key for this integration. An Apple Developer Support inquiry was submitted to clarify web-only eligibility, testing before native App Store publication, and the required setup. Await the response before proceeding; Apple remains optional, disabled, and untested. The relevant [Apple environment guide](https://developer.apple.com/documentation/signinwithapple/configuring-your-environment-for-sign-in-with-apple) states an existing App Store application requirement. No support correspondence, case identifiers, or private keys are included here.
- **Facebook pending support:** Meta for Developers registration is still blocked by the missing six-digit phone-verification SMS. The support inquiry remains unanswered. Ordinary SMS delivery does not establish the root cause of the Developers verification failure. Facebook remains optional, disabled, and untested; no workaround or account change was applied.
- **Next:** review the Apple and Meta support responses when available, then configure and manually verify only the providers selected for use. GitHub, Azure (Microsoft), and Discord remain disabled and untested with real accounts. A verified SMTP sending domain for other recipients, release-time security/dependency review, and separately approved WAF enforcement testing remain outstanding. This documentation update records the earlier deployment evidence and user confirmation; it does not rerun hosted tests, audit security, or change runtime configuration.

## Facebook OAuth verified — 2026-11-24

- Enabled Facebook in the staging Supabase project and added `facebook` alongside `google` in `NEXT_PUBLIC_AUTH_PROVIDERS` for `login-staging`. Configured the Supabase callback URL in the Meta app and stored its credentials in Supabase.
- While investigating the failed sign-in, `GET /me/permissions` showed `email` as granted and `GET /me?fields=id,email` returned only the user ID. After selecting a confirmed primary email under Facebook's email notification settings, the profile query returned `email`.
- Completed a new sign-in from the staging site's Facebook button. The browser reached the protected dashboard with the returned email, and a read-only Supabase query confirmed a recent Facebook sign-in. The Meta app is in development mode. This check covered a single eligible Facebook profile with Supabase's email requirement enabled.

## Global Constraints

- Use Node.js 24.15+ within 24.x (recommended), or Node.js 26+, with npm; keep the installed dependency versions in `package-lock.json`.
- On 2026-10-14 the user explicitly authorized connecting `https://github.com/viktar-mar/login`, committing, and pushing the reviewed starter. This supersedes the earlier no-Git constraint for that publication only. Exclude local environment files, secrets, generated files, and temporary/test artifacts; never force-push or rewrite existing history without separate authorization.
- Support Google, Facebook, Apple, GitHub, Microsoft (`azure`), and Discord; each provider and email/password must be independently configurable.
- Keep routes unprefixed by locale; resolve an enabled registered language from a locale cookie, then `Accept-Language`, then an enabled configured fallback. English and Russian are provided but optional.
- Default minimum password length is 8 and must match the Supabase project setting documented in the setup guide.
- Use only the Supabase project URL and publishable key in the application. Never add a secret key, legacy `service_role` key, provider secret, password, token, or authorization code to source control or browser output.
- Use `supabase.auth.getClaims()` in protected server layouts and data access; request-proxy redirects are not the sole authorization boundary.
- Enable RLS on `public.profiles`; authenticated users may select and update only the row where `id = auth.uid()`.
- Validate every form again on the server and accept redirect targets only through the shared safe-local-path validator.
- Do not add roles, organizations, invitations, magic links, OTP login, phone login, passkeys, MFA, SSO, provider-token storage, or an admin UI.
- Add behavior test-first, observe the expected failure, implement the smallest passing behavior, and run the focused test before the task-level verification.

## Planned File Structure

```text
.
├── .env.example                         # safe public configuration names
├── .github/workflows/ci.yml             # secret-free quality gates
├── .gitignore
├── .nvmrc                               # Node 24
├── README.md                            # adopter and provider setup
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── playwright.config.ts
├── postcss.config.mjs
├── prettier.config.mjs
├── .prettierignore
├── tsconfig.json
├── vitest.config.mts
├── vitest.setup.ts
├── e2e/auth.spec.ts
├── public/logo.svg
├── src/
│   ├── proxy.ts                         # Next.js request proxy entrypoint
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── update-password/page.tsx
│   │   ├── (protected)/
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── auth/
│   │       ├── callback/route.ts
│   │       └── confirm/route.ts
│   ├── components/
│   │   ├── auth-shell.tsx
│   │   ├── locale-switcher.tsx
│   │   ├── theme-provider.tsx
│   │   ├── theme-switcher.tsx
│   │   └── ui/{alert,button,card,input,label,spinner}.tsx
│   ├── config/
│   │   ├── auth.ts
│   │   ├── env-schema.ts
│   │   ├── env.ts
│   │   └── site.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── actions.ts
│   │   │   ├── error-map.ts
│   │   │   ├── schemas.ts
│   │   │   ├── types.ts
│   │   │   ├── server/service.ts
│   │   │   └── components/{auth-message,email-form,oauth-buttons,password-field,submit-button}.tsx
│   │   └── profile/
│   │       ├── actions.ts
│   │       ├── schema.ts
│   │       ├── server/queries.ts
│   │       └── components/profile-form.tsx
│   ├── i18n/
│   │   ├── actions.ts
│   │   ├── dictionaries/{en,ru}.ts
│   │   ├── provider.tsx
│   │   ├── server.ts
│   │   └── types.ts
│   └── lib/
│       ├── auth/{require-user,verified-identity}.ts
│       ├── navigation/safe-next.ts
│       ├── supabase/{client,proxy,server}.ts
│       └── utils/cn.ts
└── supabase/
    ├── config.toml
    ├── migrations/202609120001_create_profiles.sql
    ├── templates/{confirmation,recovery}.html
    └── tests/profiles_rls.test.sql
```

Tests live next to TypeScript source as `*.test.ts` or `*.test.tsx` unless a separate path is named above.

## Task 1: Application Foundation and Quality Commands

**Files:**

- Create: `.nvmrc`, `.gitignore`, `package.json`, `package-lock.json`
- Create: `tsconfig.json`, `next-env.d.ts`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `prettier.config.mjs`, `.prettierignore`
- Create: `vitest.config.mts`, `vitest.setup.ts`
- Create: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/page.test.tsx`
- Create: `public/logo.svg`

**Responsibilities:** Establish a runnable Next.js/Tailwind application, deterministic npm dependency graph, and lint/type/unit/build commands.

- [ ] **Step 1: Create the npm manifest and tool configuration**

Use this script surface in `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test",
    "supabase:start": "supabase start",
    "supabase:stop": "supabase stop",
    "supabase:reset": "supabase db reset --local",
    "test:db": "supabase test db",
    "verify": "npm run format:check && npm run lint && npm run typecheck && npm run test:run && npm run build"
  },
  "engines": { "node": ">=24" }
}
```

Install runtime packages with:

```bash
npm install next@latest react@latest react-dom@latest @supabase/ssr@latest @supabase/supabase-js@latest zod@latest next-themes@latest clsx@latest tailwind-merge@latest react-icons@latest
```

Install development packages with:

```bash
npm install --save-dev typescript@latest @types/node@latest @types/react@latest @types/react-dom@latest tailwindcss@latest @tailwindcss/postcss@latest postcss@latest eslint@latest eslint-config-next@latest prettier@latest prettier-plugin-tailwindcss@latest vitest@latest jsdom@latest @vitejs/plugin-react@latest vite-tsconfig-paths@latest @testing-library/react@latest @testing-library/jest-dom@latest @testing-library/user-event@latest @playwright/test@latest supabase@latest
```

Set `.nvmrc` to `24`. Configure TypeScript strict mode and alias `@/* -> ./src/*`. Configure Vitest for jsdom, React, the alias, `vitest.setup.ts`, restored mocks, and CSS support. Configure Tailwind 4 through `@tailwindcss/postcss` and `@import "tailwindcss"`.

- [ ] **Step 2: Write the failing root-page test**

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "./page";

it("offers entry to the authentication flow", () => {
  render(<HomePage />);
  expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
    "href",
    "/login",
  );
});
```

- [ ] **Step 3: Run the test and confirm the missing page/config failure**

Run: `npm run test:run -- src/app/page.test.tsx`

Expected: FAIL because `src/app/page.tsx` or its tested sign-in link does not exist.

- [ ] **Step 4: Implement the minimal app shell and root page**

Create metadata, root `<html>`/`<body>`, import `globals.css`, render the local logo, product placeholder, and a `/login` link named `Sign in`. Use a simple accessible layout; theme and translations are added in later tasks.

- [ ] **Step 5: Run foundation verification**

Run:

```bash
npm run test:run -- src/app/page.test.tsx
npm run lint
npm run typecheck
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit the foundation**

```bash
git add .nvmrc .gitignore .prettierignore package.json package-lock.json tsconfig.json next-env.d.ts next.config.ts eslint.config.mjs postcss.config.mjs prettier.config.mjs vitest.config.mts vitest.setup.ts public src/app
git commit -m "chore: scaffold Next.js auth starter"
```

## Task 2: Typed Public Configuration and Safe Redirects

**Files:**

- Create: `.env.example`
- Create: `src/config/env-schema.ts`, `src/config/env-schema.test.ts`
- Create: `src/config/env.ts`, `src/config/auth.ts`, `src/config/site.ts`
- Create: `src/lib/navigation/safe-next.ts`, `src/lib/navigation/safe-next.test.ts`

**Interfaces:**

- `parsePublicEnv(input: PublicEnvInput): PublicEnv`
- `AuthProvider = "google" | "facebook" | "apple" | "github" | "azure" | "discord"`
- `authConfig: { emailEnabled: boolean; providers: readonly AuthProvider[]; passwordMinLength: 8 }`
- `siteConfig: { name; description; logo; defaultLocale; locales; afterLoginPath }`
- `safeNextPath(value: string | null | undefined, fallback: string): string`

- [ ] **Step 1: Write failing configuration and redirect tests**

Cover these exact cases:

```ts
expect(parsePublicEnv(validInput).authProviders).toEqual(["google", "github"]);
expect(() => parsePublicEnv({ ...validInput, authProviders: "google,unknown" })).toThrow(/unknown/i);
expect(() => parsePublicEnv({ ...validInput, authProviders: "", emailAuth: "false" })).toThrow(/method/i);
expect(safeNextPath("/profile?tab=account", "/dashboard")).toBe("/profile?tab=account");
expect(safeNextPath("https://evil.example", "/dashboard")).toBe("/dashboard");
expect(safeNextPath("//evil.example", "/dashboard")).toBe("/dashboard");
expect(safeNextPath("/\\evil.example", "/dashboard")).toBe("/dashboard");
```

- [ ] **Step 2: Run the focused tests and confirm missing-module failures**

Run: `npm run test:run -- src/config/env-schema.test.ts src/lib/navigation/safe-next.test.ts`

Expected: FAIL because the parser and redirect validator do not exist.

- [ ] **Step 3: Implement schemas and static configuration**

Use Zod to validate:

```ts
const providerSchema = z.enum([
  "google",
  "facebook",
  "apple",
  "github",
  "azure",
  "discord",
]);
```

`src/config/env.ts` must pass direct property reads so Next.js can inline public values:

```ts
export const publicEnv = parsePublicEnv({
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  authProviders: process.env.NEXT_PUBLIC_AUTH_PROVIDERS,
  emailAuth: process.env.NEXT_PUBLIC_ENABLE_EMAIL_AUTH,
});
```

Reject control characters, backslashes, protocol-relative paths, absolute URLs, and non-leading-slash paths in `safeNextPath`.

- [ ] **Step 4: Add the safe environment template**

```dotenv
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=copy-the-publishable-key-from-supabase-status
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_AUTH_PROVIDERS=google,facebook,apple,github,azure,discord
NEXT_PUBLIC_ENABLE_EMAIL_AUTH=true
```

- [ ] **Step 5: Run task verification**

Run: `npm run test:run -- src/config src/lib/navigation && npm run typecheck`

Expected: all tests and type checking pass.

- [ ] **Step 6: Commit configuration**

```bash
git add .env.example src/config src/lib/navigation
git commit -m "feat: add typed auth configuration"
```

## Task 3: Pathless English/Russian Localization

**Files:**

- Create: `src/i18n/types.ts`
- Create: `src/i18n/dictionaries/en.ts`, `src/i18n/dictionaries/ru.ts`
- Create: `src/i18n/server.ts`, `src/i18n/server.test.ts`
- Create: `src/i18n/provider.tsx`, `src/i18n/provider.test.tsx`
- Create: `src/i18n/actions.ts`
- Create: `src/components/locale-switcher.tsx`, `src/components/locale-switcher.test.tsx`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/page.test.tsx`

**Interfaces:**

- `Locale = "en" | "ru"`
- `Dictionary` is inferred from the English dictionary; the Russian dictionary must satisfy the same shape.
- `chooseLocale(cookieValue, acceptLanguage, supported, fallback): Locale`
- `getRequestLocale(): Promise<Locale>`
- `getDictionary(locale): Dictionary`
- `setLocaleAction(locale: Locale): Promise<void>` sets `auth-starter-locale` with `sameSite: "lax"`, one-year max age, and `/` path.
- `useDictionary(): { locale: Locale; dictionary: Dictionary }`

- [ ] **Step 1: Write failing locale precedence tests**

```ts
expect(chooseLocale("ru", "en-US,en;q=0.9", ["en", "ru"], "en")).toBe("ru");
expect(chooseLocale("xx", "ru-RU,ru;q=0.9", ["en", "ru"], "en")).toBe("ru");
expect(chooseLocale(undefined, "de-DE", ["en", "ru"], "en")).toBe("en");
```

Add a provider test proving `useDictionary()` returns Russian `auth.signIn`, plus a switcher test proving that selecting English calls `setLocaleAction("en")` and refreshes the current route.

- [ ] **Step 2: Run locale tests and confirm failures**

Run: `npm run test:run -- src/i18n src/components/locale-switcher.test.tsx`

Expected: FAIL because locale resolution, provider, and switcher are absent.

- [ ] **Step 3: Implement typed dictionaries and locale resolution**

Include every string category needed by later tasks: navigation, login, signup, email confirmation, password recovery/update, OAuth provider labels, dashboard, profile, validation, generic errors, theme, and locale names. Parse weighted `Accept-Language` values and match both exact tags and the primary subtag.

- [ ] **Step 4: Implement provider, server action, and switcher**

The root layout resolves locale on the server and passes only the selected dictionary into the client provider. The switcher calls the server action inside a transition, then `router.refresh()`; no locale is added to the URL.

- [ ] **Step 5: Localize the root page and run verification**

Run: `npm run test:run -- src/i18n src/components/locale-switcher.test.tsx src/app/page.test.tsx && npm run typecheck`

Expected: all commands exit 0 and the English fallback root link remains `/login`.

- [ ] **Step 6: Commit localization**

```bash
git add src/i18n src/components/locale-switcher.tsx src/components/locale-switcher.test.tsx src/app/layout.tsx src/app/page.tsx src/app/page.test.tsx
git commit -m "feat: add English and Russian localization"
```

## Task 4: Theme, Accessible UI Primitives, and Auth Shell

**Files:**

- Create: `src/lib/utils/cn.ts`, `src/lib/utils/cn.test.ts`
- Create: `src/components/theme-provider.tsx`, `src/components/theme-switcher.tsx`, `src/components/theme-switcher.test.tsx`
- Create: `src/components/ui/alert.tsx`, `button.tsx`, `card.tsx`, `input.tsx`, `label.tsx`, `spinner.tsx`
- Create: `src/components/auth-shell.tsx`, `src/components/auth-shell.test.tsx`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`

**Interfaces:**

- `cn(...inputs: ClassValue[]): string`
- `ThemeProvider` wraps `next-themes` with attribute `class`, default `system`, and system theme enabled.
- `AuthShell({ title, description, children, footer })`

- [ ] **Step 1: Write failing UI behavior tests**

Test that `cn("p-2", false && "hidden", "p-4")` yields the Tailwind-merged `p-4`. Test that `AuthShell` exposes its title as a heading and renders the logo alt text from `siteConfig.name`. Test that the theme switcher has an accessible localized label and calls `setTheme`.

- [ ] **Step 2: Run focused tests and confirm failures**

Run: `npm run test:run -- src/lib/utils src/components/auth-shell.test.tsx src/components/theme-switcher.test.tsx`

Expected: FAIL because the utilities and components do not exist.

- [ ] **Step 3: Implement local UI primitives and theme**

Build small `forwardRef` primitives that preserve native props. Use CSS variables in `globals.css` for background, foreground, card, border, primary, destructive, muted, ring, and radius in light and dark modes. Add visible `:focus-visible` treatment and a reduced-motion rule. Do not add a component runtime beyond packages already installed.

- [ ] **Step 4: Compose the application shell**

Wrap the app with `ThemeProvider` and `I18nProvider`, set `<html lang={locale} suppressHydrationWarning>`, and place theme/locale controls in a shared header. Ensure the auth shell is usable at 320 px width and keeps labels visible.

- [ ] **Step 5: Run task verification**

Run: `npm run test:run -- src/lib/utils src/components && npm run lint && npm run typecheck`

Expected: all commands exit 0.

- [ ] **Step 6: Commit UI foundation**

```bash
git add src/lib/utils src/components src/app/globals.css src/app/layout.tsx
git commit -m "feat: add themeable accessible UI shell"
```

## Task 5: Supabase SSR Adapter and Request Proxy

**Files:**

- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/proxy.ts`, `src/lib/supabase/proxy.test.ts`
- Create: `src/lib/auth/verified-identity.ts`, `src/lib/auth/verified-identity.test.ts`
- Create: `src/proxy.ts`

**Interfaces:**

- `createBrowserSupabaseClient(): SupabaseClient`
- `createServerSupabaseClient(): Promise<SupabaseClient>`
- `getVerifiedIdentity(supabase?): Promise<{ userId: string; email?: string } | null>`
- `classifyAuthRoute(pathname): "protected" | "anonymous-only" | "public"`
- `updateSupabaseSession(request: NextRequest): Promise<NextResponse>`

- [ ] **Step 1: Write failing route-classification tests**

```ts
expect(classifyAuthRoute("/dashboard")).toBe("protected");
expect(classifyAuthRoute("/profile/settings")).toBe("protected");
expect(classifyAuthRoute("/login")).toBe("anonymous-only");
expect(classifyAuthRoute("/auth/callback")).toBe("public");
```

Also inject a fake claims result into the proxy decision helper and assert: anonymous protected requests go to `/login?next=%2Fdashboard`; authenticated login requests go to `/dashboard`; public requests do not redirect. Test that `getVerifiedIdentity` returns a typed `sub`/email pair from `getClaims()`, returns `null` on an invalid claim, and never calls `getSession()`.

- [ ] **Step 2: Run the focused test and confirm failure**

Run: `npm run test:run -- src/lib/supabase/proxy.test.ts`

Expected: FAIL because the adapter and route rules are missing.

- [ ] **Step 3: Implement browser and server clients**

Use `createBrowserClient` for client code. Use `createServerClient` plus `await cookies()` on the server, forwarding `getAll()` and best-effort `setAll()` exactly through the adapter. Read only `publicEnv.supabaseUrl` and `publicEnv.supabasePublishableKey`. Implement `getVerifiedIdentity` as the shared non-redirecting `getClaims()` reader for auth and protected pages.

- [ ] **Step 4: Implement cookie refresh and redirect decisions**

The proxy must call `getClaims()`, preserve every cookie written by Supabase on both pass-through and redirect responses, and send only a safe local `next` path. The root entrypoint delegates directly:

```ts
export async function proxy(request: NextRequest) {
  return updateSupabaseSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
```

- [ ] **Step 5: Run adapter verification**

Run: `npm run test:run -- src/lib/supabase src/lib/auth/verified-identity.test.ts && npm run typecheck`

Expected: tests pass and server-only modules are never imported into client components.

- [ ] **Step 6: Commit the adapter**

```bash
git add src/lib/supabase src/lib/auth/verified-identity.ts src/lib/auth/verified-identity.test.ts src/proxy.ts
git commit -m "feat: add Supabase SSR session adapter"
```

## Task 6: Profiles Migration, Trigger, Grants, and RLS Tests

**Files:**

- Create: `supabase/config.toml`
- Create: `supabase/migrations/202609120001_create_profiles.sql`
- Create: `supabase/templates/confirmation.html`, `supabase/templates/recovery.html`
- Create: `supabase/tests/profiles_rls.test.sql`

**Responsibilities:** Reproduce the database locally/remotely, create profiles safely, and prove owner-only access at the database boundary.

- [ ] **Step 1: Initialize local Supabase configuration**

Run: `npx supabase init`

Set the generated config to these values, leaving unrelated generated defaults intact:

```toml
project_id = "generic-supabase-auth-starter"

[auth]
site_url = "http://localhost:3000"
additional_redirect_urls = [
  "http://localhost:3000/auth/callback",
  "http://localhost:3000/auth/confirm",
  "http://localhost:3000/update-password",
]
minimum_password_length = 8

[auth.email]
enable_signup = true
enable_confirmations = true

[auth.email.template.confirmation]
subject = "Confirm your email"
content_path = "./supabase/templates/confirmation.html"

[auth.email.template.recovery]
subject = "Reset your password"
content_path = "./supabase/templates/recovery.html"

[inbucket]
enabled = true
port = 54324
```

Do not enable or commit social-provider secrets in local config.

- [ ] **Step 2: Write the failing pgTAP test**

Create a transaction-scoped test that plans assertions for:

- the `public.profiles` table, primary key, foreign key, and RLS flag;
- the automatic profile row created for a test `auth.users` insert, including normalized/truncated metadata;
- anonymous users seeing zero profile rows;
- an authenticated owner selecting and updating exactly their row;
- another authenticated user being unable to select or update that row;
- authenticated and anonymous direct inserts being rejected;
- client updates to `id`, `created_at`, or `updated_at` and client deletes being rejected;
- the database trigger changing `updated_at` after an allowed profile-field update.

Use fixed test UUIDs, `set local role authenticated`, and `set local request.jwt.claim.sub` so `auth.uid()` is evaluated under the intended identity. End with `select * from finish(); rollback;`.

- [ ] **Step 3: Start the stack and observe the expected database-test failure**

Run:

```bash
npm run supabase:start
npm run test:db
```

Expected: FAIL because `public.profiles` and its policies do not exist. If Docker is unavailable, record this verification as pending and continue only with SQL static review until Docker is available.

- [ ] **Step 4: Implement the migration**

The migration must:

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 100),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, avatar_url) on table public.profiles to authenticated;
```

Add a `security definer set search_path = ''` `public.handle_new_user()` trigger function that inserts a trimmed/truncated display name and an avatar URL from `raw_user_meta_data`, tolerates missing values, and fully qualifies objects. Add an `updated_at` trigger. Create separate `select` and `update` policies `to authenticated`, both using `(select auth.uid()) = id`, with an update `with check` clause using the same expression.

- [ ] **Step 5: Add SSR-compatible local email templates**

Keep the HTML minimal and put the action links on the application origin passed as `RedirectTo`:

```html
<!-- confirmation.html -->
<h2>Confirm your email</h2>
<p>
  <a href="{{ .RedirectTo }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
    Confirm email
  </a>
</p>
```

```html
<!-- recovery.html -->
<h2>Reset your password</h2>
<p>
  <a href="{{ .RedirectTo }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">
    Reset password
  </a>
</p>
```

- [ ] **Step 6: Reset and verify the database**

Run:

```bash
npm run supabase:reset
npm run test:db
```

Expected: all pgTAP assertions pass.

- [ ] **Step 7: Commit the database contract**

```bash
git add supabase package.json package-lock.json
git commit -m "feat: add protected user profiles schema"
```

## Task 7: Auth Validation, Error Model, and Server Services

**Files:**

- Create: `src/features/auth/types.ts`
- Create: `src/features/auth/schemas.ts`, `src/features/auth/schemas.test.ts`
- Create: `src/features/auth/error-map.ts`, `src/features/auth/error-map.test.ts`
- Create: `src/features/auth/server/service.ts`, `src/features/auth/server/service.test.ts`
- Create: `src/features/auth/actions.ts`, `src/features/auth/actions.test.ts`

**Interfaces:**

- `AuthErrorCode = "invalid_credentials" | "email_not_confirmed" | "weak_password" | "rate_limited" | "invalid_link" | "provider_unavailable" | "unexpected"`
- `AuthActionState = { status: "idle" } | { status: "success"; code: "check_email" | "recovery_sent" } | { status: "error"; code: AuthErrorCode; fieldErrors?: Record<string, string[]> }`
- Zod schemas: `loginSchema`, `signupSchema`, `forgotPasswordSchema`, `updatePasswordSchema`, `providerSchema`
- Service methods accept a Supabase client and typed input, returning a discriminated result without redirecting.
- Server actions validate `FormData`, call services, map errors, and redirect only after success.

- [ ] **Step 1: Write failing validation and safe-error tests**

Assert invalid email rejection, password length 7 rejection, mismatched signup/update confirmation rejection, disabled provider rejection, stable mapping from Supabase error codes, and fallback to `unexpected` without returning an original error message.

- [ ] **Step 2: Run the focused tests and confirm failure**

Run: `npm run test:run -- src/features/auth/schemas.test.ts src/features/auth/error-map.test.ts`

Expected: FAIL because the schemas and mapping do not exist.

- [ ] **Step 3: Implement types, schemas, and error mapping**

Prefer documented Supabase error `code` values. Never branch on or display a raw backend message except in a sanitized server log. Keep `AuthActionState` serializable for React `useActionState`.

- [ ] **Step 4: Write failing service/action tests with an injected Supabase double**

Cover calls to `signInWithPassword`, `signUp`, `resetPasswordForEmail`, `updateUser`, `signOut`, and `signInWithOAuth`. Prove that signup/recovery use the configured site origin, successful login uses `safeNextPath`, reset returns the same `recovery_sent` response whether Supabase reveals a user or not, and OAuth rejects a provider not enabled in `authConfig`.

- [ ] **Step 5: Implement services and thin server actions**

Use `"use server"` only in `actions.ts`. Keep API interaction in `server/service.ts`. Build email redirect origins from the validated `publicEnv.siteUrl`; do not trust request headers. Use the shared error model for every expected failure.

- [ ] **Step 6: Run task verification**

Run: `npm run test:run -- src/features/auth && npm run typecheck`

Expected: all tests pass.

- [ ] **Step 7: Commit auth domain logic**

```bash
git add src/features/auth
git commit -m "feat: add validated Supabase auth actions"
```

## Task 8: Email/Password Pages and Form Components

**Files:**

- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`
- Create: `src/app/(auth)/forgot-password/page.tsx`, `src/app/(auth)/update-password/page.tsx`
- Create: `src/features/auth/components/auth-message.tsx`
- Create: `src/features/auth/components/email-form.tsx`, `src/features/auth/components/email-form.test.tsx`
- Create: `src/features/auth/components/password-field.tsx`, `src/features/auth/components/password-field.test.tsx`
- Create: `src/features/auth/components/submit-button.tsx`

**Interfaces:**

- `EmailForm({ mode: "login" | "signup" | "forgot" | "update", next?: string })`
- `PasswordField` preserves native input props and supplies an accessible show/hide control.
- `AuthMessage({ state })` renders only dictionary text selected from the stable state code.

- [ ] **Step 1: Write failing form behavior tests**

Test all four modes. Assert correct labels and autocomplete values, signup/update confirmation, password visibility toggle, disabled submit while pending, localized field errors, neutral recovery success, login/signup cross-links, and preservation of a sanitized `next` value. Assert email forms are absent when `authConfig.emailEnabled` is false.

- [ ] **Step 2: Run focused tests and confirm failure**

Run: `npm run test:run -- src/features/auth/components`

Expected: FAIL because the forms do not exist.

- [ ] **Step 3: Implement form components with `useActionState`**

Associate every error through `aria-describedby`, announce page-level results using `role="status"` or `role="alert"`, retain non-secret email input after a recoverable failure, and never repopulate password fields. Use `useFormStatus` in the submit button.

- [ ] **Step 4: Compose the four auth pages**

Use `AuthShell`, resolve dictionary on the server, export useful metadata, and redirect already-authenticated login/signup visitors using `getVerifiedIdentity`. The update page must refuse rendering the form unless `getVerifiedIdentity` returns a valid current claim after the recovery link exchange.

- [ ] **Step 5: Run task verification**

Run: `npm run test:run -- src/features/auth/components src/app && npm run lint && npm run typecheck`

Expected: all tests and static checks pass.

- [ ] **Step 6: Commit email/password UI**

```bash
git add src/app src/features/auth/components
git commit -m "feat: add email authentication pages"
```

## Task 9: Configurable Social Login and Auth Route Handlers

**Files:**

- Create: `src/features/auth/components/oauth-buttons.tsx`, `src/features/auth/components/oauth-buttons.test.tsx`
- Create: `src/app/auth/callback/route.ts`, `src/app/auth/callback/route.test.ts`
- Create: `src/app/auth/confirm/route.ts`, `src/app/auth/confirm/route.test.ts`
- Modify: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`
- Modify: `src/i18n/dictionaries/en.ts`, `src/i18n/dictionaries/ru.ts`

**Interfaces:**

- Provider registry preserves configured order and maps `azure` to the localized Microsoft label.
- `/auth/callback`: accepts one PKCE `code` plus optional safe `next`; exchanges the code, strips it from the destination, and redirects.
- `/auth/confirm`: accepts `token_hash` and only `email` or `recovery`; calls `verifyOtp`, strips auth parameters, and redirects to `/dashboard` or `/update-password` respectively.

- [ ] **Step 1: Write failing OAuth-button tests**

Given `providers: ["google", "azure", "discord"]`, assert exactly three buttons, in that order, with Google/Microsoft/Discord labels and hidden provider inputs. Assert an empty provider list renders no divider when email auth is enabled.

- [ ] **Step 2: Run the component test and confirm failure**

Run: `npm run test:run -- src/features/auth/components/oauth-buttons.test.tsx`

Expected: FAIL because the provider registry and buttons do not exist.

- [ ] **Step 3: Implement provider registry and social buttons**

Use local provider metadata and `react-icons` brand icons. Submit through the OAuth server action. Disable all buttons while one action is pending, but include the chosen provider in the form data.

- [ ] **Step 4: Write failing route-handler tests**

Mock `createServerSupabaseClient`. Prove OAuth success calls `exchangeCodeForSession` once and redirects to a safe path; missing/failed codes redirect to `/login?error=invalid_link`; absolute or protocol-relative `next` inputs fall back to `/dashboard`. Prove email confirmation allows only `email` and `recovery`, calls `verifyOtp({ token_hash, type })`, never includes the token hash in its redirect, and sends recovery sessions only to `/update-password`.

- [ ] **Step 5: Implement both route handlers**

Map external failures to stable error query values. Build redirect URLs from the validated `publicEnv.siteUrl` rather than a request `Host` header, replace the pathname, clear all original search parameters, and add only an allowlisted error code when needed.

- [ ] **Step 6: Add social buttons to login and signup and verify**

Run: `npm run test:run -- src/features/auth/components/oauth-buttons.test.tsx src/app/auth && npm run typecheck`

Expected: all tests pass.

- [ ] **Step 7: Commit social and callback flows**

```bash
git add src/features/auth/components/oauth-buttons.tsx src/features/auth/components/oauth-buttons.test.tsx src/app/auth src/app/'(auth)' src/i18n/dictionaries
git commit -m "feat: add configurable social authentication"
```

## Task 10: Protected Dashboard, Profile, and Logout

**Files:**

- Create: `src/lib/auth/require-user.ts`, `src/lib/auth/require-user.test.ts`
- Create: `src/app/(protected)/layout.tsx`
- Create: `src/app/(protected)/dashboard/page.tsx`
- Create: `src/app/(protected)/profile/page.tsx`
- Create: `src/features/profile/schema.ts`, `src/features/profile/schema.test.ts`
- Create: `src/features/profile/server/queries.ts`, `src/features/profile/server/queries.test.ts`
- Create: `src/features/profile/actions.ts`, `src/features/profile/actions.test.ts`
- Create: `src/features/profile/components/profile-form.tsx`, `src/features/profile/components/profile-form.test.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**

- `requireUser(nextPath?: string): Promise<{ supabase; userId: string; email?: string }>` wraps `getVerifiedIdentity`, reuses the server client, and redirects anonymous callers to `/login` with a safe continuation.
- `getOwnProfile(supabase, userId): Promise<Profile | null>` always filters by the verified claim ID.
- `updateProfileAction(previousState, formData): Promise<ProfileActionState>` derives user ID from claims, never from form data.

- [ ] **Step 1: Write failing guard and profile-schema tests**

Assert missing/invalid claims redirect to login, valid claims return `sub`, no `getSession()` call is made, names over 100 characters fail, whitespace-only names fail, and avatar URLs allow only `http:` or `https:` when present.

- [ ] **Step 2: Run focused tests and confirm failure**

Run: `npm run test:run -- src/lib/auth src/features/profile/schema.test.ts`

Expected: FAIL because the guard and schema do not exist.

- [ ] **Step 3: Implement the secure guard and profile data functions**

Call `getClaims()` on the server client and read `claims.sub` only after type checking it as a non-empty string. Query `.from("profiles").select("id, display_name, avatar_url, created_at, updated_at").eq("id", userId).maybeSingle()`. Treat RLS as mandatory even though the query includes the ID.

- [ ] **Step 4: Write failing action and component tests**

Prove updates use the claim ID instead of submitted identity fields, validation errors are localized, the current profile values render, and logout invokes the existing auth action. Prove the protected layout does not render children after an anonymous redirect.

- [ ] **Step 5: Implement protected pages and profile form**

The dashboard displays the verified email/ID and links to profile. The profile form edits display name and avatar URL. Navigation exposes dashboard, profile, theme, locale, and logout. Avoid exposing access tokens or raw claims.

- [ ] **Step 6: Run task verification**

Run: `npm run test:run -- src/lib/auth src/features/profile src/app/'(protected)' && npm run lint && npm run typecheck`

Expected: all commands exit 0.

- [ ] **Step 7: Commit protected account UI**

```bash
git add src/lib/auth src/features/profile src/app/'(protected)' src/app/page.tsx
git commit -m "feat: add protected dashboard and profile"
```

## Task 11: Browser Smoke Tests and Local Supabase Workflow

**Files:**

- Create: `playwright.config.ts`
- Create: `e2e/auth.spec.ts`
- Modify: `supabase/config.toml`
- Modify: `package.json`, `package-lock.json`

**Responsibilities:** Prove the user-visible local email flow and protected redirects; keep external social accounts out of automated CI.

- [ ] **Step 1: Configure Playwright against the local app**

Use Chromium by default, retain trace on first retry, and start `npm run dev` on port 3000 with local Supabase public values supplied as environment variables. Fail fast with a clear message when the local Supabase stack is not reachable. Do not commit generated reports, traces, screenshots, or storage state.

- [ ] **Step 2: Write the protected-route and form smoke tests first**

Assert `/dashboard` redirects to `/login?next=%2Fdashboard`, login/signup/recovery pages show their accessible forms, locale survives navigation, theme toggles, and configured social buttons appear in the configured order.

- [ ] **Step 3: Run the smoke tests and confirm any missing behavior**

Run: `npm run test:e2e -- --project=chromium`

Expected before fixes: at least one assertion fails if integration wiring or accessibility names differ from the contract.

- [ ] **Step 4: Add the local email lifecycle test**

Generate a unique address under `example.test`, submit signup, and poll this URL until Mailpit returns the confirmation HTML:

```ts
const query = encodeURIComponent(`to:"${email}"`);
const messageUrl = `http://127.0.0.1:54324/view/latest.html?query=${query}`;
```

Extract only an `http://localhost:3000/auth/confirm` link, visit it, assert `/dashboard`, log out, log in again, request recovery, fetch the new matching message through the same Mailpit endpoint, open its `/auth/confirm` link, change the password, and verify login with the new password. Keep email helpers inside `e2e/auth.spec.ts` until a second test needs them, and give polling a 10-second deadline with 250-millisecond intervals.

- [ ] **Step 5: Fix only integration gaps exposed by the test and rerun**

Run:

```bash
npm run supabase:reset
npm run test:e2e -- --project=chromium
```

Expected: the full email lifecycle and route smoke tests pass. External OAuth is limited to button/configuration and callback contract tests.

- [ ] **Step 6: Commit browser coverage**

```bash
git add playwright.config.ts e2e supabase/config.toml package.json package-lock.json .gitignore
git commit -m "test: cover local authentication journeys"
```

## Task 12: Adopter Documentation and Secret-Free CI

**Files:**

- Create: `README.md`
- Create: `.github/workflows/ci.yml`
- Modify: `.env.example`
- Modify: `package.json`

**Responsibilities:** Make the repository usable without prior Supabase knowledge and continuously verify everything that requires no external account credentials.

- [ ] **Step 1: Write a documentation acceptance checklist before the README**

The checklist must require exact instructions for prerequisites, local/cloud Supabase choices, environment values, migrations, email templates, password policy, each provider, redirects, branding, locale, Vercel, alternate Node hosting, test commands, and production hardening. It must explicitly tell readers not to share or commit secrets.

- [ ] **Step 2: Write the README from that checklist**

Link the provider sections to the official Supabase Google, Facebook, Apple, GitHub, Azure, and Discord guides. Explain that provider callback URLs point to Supabase, while Supabase allowed redirect URLs point back to the application. Include localhost, Vercel preview wildcard, and production examples. Document custom SMTP, provider app review, restricted redirect allowlists, password policy, rate limits, optional CAPTCHA, RLS tests, and Security Advisor review.

- [ ] **Step 3: Verify README commands against the package scripts**

Run every read-only/help command shown in the README and compare every named npm script with `npm run`. Search for accidental secret-looking JWTs or keys:

```bash
rg -n "service_role|sb_secret_|eyJ[A-Za-z0-9_-]{20,}|client_secret" . --glob '!docs/superpowers/**'
```

Expected: only warnings/documentation text, never an actual value.

- [ ] **Step 4: Add GitHub Actions CI**

On pushes and pull requests, use Node 24 with npm cache, run `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm run test:run`. Run `npm run build` with these explicit inert public values; do not add repository secrets:

```yaml
env:
  NEXT_PUBLIC_SUPABASE_URL: http://127.0.0.1:54321
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: sb_publishable_ci_test_only
  NEXT_PUBLIC_SITE_URL: http://localhost:3000
  NEXT_PUBLIC_AUTH_PROVIDERS: ""
  NEXT_PUBLIC_ENABLE_EMAIL_AUTH: "true"
```

- [ ] **Step 5: Run the same secret-free verification locally**

Run:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test:run
npm run build
```

Expected: all commands exit 0 with the inert public CI environment set exactly as in the workflow.

- [ ] **Step 6: Commit documentation and CI**

```bash
git add README.md .github/workflows/ci.yml .env.example package.json
git commit -m "docs: add setup guide and CI"
```

## Task 13: Final Security and Release Verification

**Files:**

- Modify only files required to fix a demonstrated verification failure.

**Responsibilities:** Produce evidence that the starter satisfies the approved specification before calling it complete.

- [ ] **Step 1: Run the complete secret-free quality gate from a clean install**

Run:

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm run test:run
npm run build
```

Expected: all commands exit 0.

- [ ] **Step 2: Run local database and browser integration checks**

With Docker running:

```bash
npm run supabase:start
npm run supabase:reset
npm run test:db
npm run test:e2e -- --project=chromium
```

Expected: database and browser suites pass. Capture the commands and summaries in the final handoff; do not commit generated reports.

- [ ] **Step 3: Audit auth boundaries and secrets**

Confirm protected layouts and profile queries call `getClaims()`, no server authorization relies on `getSession()`, every profile table operation is covered by grants plus RLS, redirect handlers use `safeNextPath`, and no secrets exist in tracked files. Run:

```bash
rg -n "getSession\(|service_role|sb_secret_|client_secret|provider_token" src supabase .env.example README.md
git grep -n "NEXT_PUBLIC_.*SECRET"
```

Expected: no unsafe auth call or secret usage; documentation warnings may match only when clearly marked as values never to add.

- [ ] **Step 4: Verify the working tree and review the final diff**

Run:

```bash
git status --short
git log --oneline --decorate -15
git diff HEAD~12..HEAD --check
```

Expected: clean working tree, focused task commits, and no whitespace errors. Adjust the revision range if fewer than 12 implementation commits exist, using the design commit as the base.

- [ ] **Step 5: Commit any verification-driven fix separately**

If and only if a preceding check exposed a defect, add the focused files, rerun the failing check plus its neighbors, and commit with a message describing that concrete fix. If every check passed, do not create an empty commit.
