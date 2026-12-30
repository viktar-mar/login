import { setTimeout as sleep } from "node:timers/promises";

const origin = "https://login-staging.vercel.app";
const sha = process.env.GITHUB_SHA;
if (!/^[0-9a-f]{40}$/.test(sha ?? "")) throw new Error("Missing Git SHA");

function request(path) {
  return fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(8000),
    headers: { "Cache-Control": "no-cache" },
  });
}

// Vercel may still be serving the previous release while it assigns the alias.
const deadline = Date.now() + 10 * 60_000;
let problem = "waiting for the new revision";
while (Date.now() < deadline) {
  try {
    const login = await request("/login");
    const html = await login.text();
    if (login.headers.get("x-app-revision") !== sha) {
      problem = "expected revision not yet live";
    } else if (
      login.status !== 200 ||
      !html.includes('name="email"') ||
      !html.includes('name="password"')
    ) {
      problem = "missing email login form";
    } else {
      const guest = await request("/dashboard");
      const target = new URL(guest.headers.get("location") ?? "/", origin);
      if (
        guest.status === 307 &&
        target.origin === origin &&
        target.pathname === "/login" &&
        target.searchParams.get("next") === "/dashboard"
      ) {
        console.log(`Login and guest redirect verified on ${sha}`);
        process.exit(0);
      }
      problem = "unexpected guest dashboard response";
    }
  } catch {
    problem = "staging request failed";
  }
  console.log(problem);
  await sleep(10_000);
}
throw new Error(problem);
