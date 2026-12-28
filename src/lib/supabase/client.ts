"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { publicEnv } from "@/config/env";
import { sessionCookieOptions } from "./options";

export function createBrowserSupabaseClient(): SupabaseClient {
  return createBrowserClient(
    publicEnv.supabaseUrl,
    publicEnv.supabasePublishableKey,
    { cookieOptions: sessionCookieOptions },
  );
}
