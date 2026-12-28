import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { publicEnv } from "@/config/env";
import { sessionCookieOptions, supabaseTransport } from "./options";

export async function createServerSupabaseClient({
  readOnly = false,
}: { readOnly?: boolean } = {}): Promise<SupabaseClient> {
  const cookieStore = await cookies();

  return createServerClient(
    publicEnv.supabaseUrl,
    publicEnv.supabasePublishableKey,
    {
      global: supabaseTransport,
      cookieOptions: sessionCookieOptions,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Proxy refreshes cookies before rendering. Actions and route handlers
          // must surface failed writes instead of claiming the login succeeded.
          if (readOnly) return;
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}
