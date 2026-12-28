import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";

function localSupabaseEnvironment() {
  let status: Record<string, string>;
  try {
    // Capture CLI output in memory: status also contains privileged keys, which
    // must never be printed, written to disk, or passed to the browser server.
    status = JSON.parse(
      execFileSync(
        resolve("node_modules/.bin/supabase"),
        ["status", "--output", "json"],
        {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          // Playwright bounds the entire startup, including this CLI call.
        },
      ),
    );
  } catch {
    throw new Error(
      "Local Supabase is not reachable. Start Docker, then run npm run supabase:start -- --exclude vector,logflare before browser tests.",
    );
  }

  const publicKey = status.PUBLISHABLE_KEY || status.ANON_KEY;
  if (status.API_URL !== "http://127.0.0.1:54321" || !publicKey) {
    throw new Error(
      "Browser tests require local Supabase on port 54321 and its public key.",
    );
  }

  return {
    NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publicKey,
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    NEXT_PUBLIC_ENABLE_EMAIL_AUTH: "true",
    NEXT_PUBLIC_CAPTCHA_PROVIDER: "none",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
    NEXT_PUBLIC_AUTH_PROVIDERS: "github,google,azure",
  };
}

// Only the server process needs the local public key. Reading the CLI status
// in playwright.config.ts repeated it for workers and even test discovery.
const server = spawn(
  process.execPath,
  [
    resolve("node_modules/next/dist/bin/next"),
    "dev",
    "--hostname",
    "localhost",
    "--port",
    "3000",
  ],
  { env: { ...process.env, ...localSupabaseEnvironment() }, stdio: "inherit" },
);
server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
