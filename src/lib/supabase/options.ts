import { publicEnv } from "@/config/env";

// Bound each SDK request, including Auth (the PostgREST timeout only covers DB).
// Preserve any earlier caller cancellation. Never replay a credential-bearing
// request at a redirect destination or cache the response across sessions.
const requestTimeoutMs = 15_000;

export const supabaseTransport = {
  fetch(input: RequestInfo | URL, init?: RequestInit) {
    const deadline = AbortSignal.timeout(requestTimeoutMs);
    const signal =
      init?.signal ?? (input instanceof Request ? input.signal : null);
    return fetch(input, {
      ...init,
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
      cache: "no-store",
      redirect: "error",
    });
  },
};

export const sessionCookieOptions = {
  secure: publicEnv.siteUrl.startsWith("https:"),
};
