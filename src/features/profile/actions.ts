"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedIdentity } from "@/lib/auth/verified-identity";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { profileSchema } from "./schema";
import type { ProfileActionState } from "./types";

const profileVersion = z.iso.datetime({ offset: true });

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  if (
    !(formData instanceof FormData) ||
    ["displayName", "avatarUrl", "expectedOwner", "expectedVersion"].some(
      (name) => formData.getAll(name).length > 1,
    )
  ) {
    return { status: "error", code: "unexpected" };
  }
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    avatarUrl: formData.get("avatarUrl") ?? undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      code: "validation",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const identity = await getVerifiedIdentity(supabase);
    if (!identity) return { status: "error", code: "unauthorized" };

    // Older callers omit both fields. Neither field can authorize a write.
    const owner = formData.get("expectedOwner");
    const version = formData.get("expectedVersion");
    if (
      (owner !== null || version !== null) &&
      (owner !== identity.userId || !profileVersion.safeParse(version).success)
    ) {
      return { status: "error", code: "conflict" };
    }

    const update = supabase
      .from("profiles")
      .update({
        display_name: parsed.data.displayName,
        avatar_url: parsed.data.avatarUrl,
      })
      .eq("id", identity.userId);
    // Compare and write in the same statement, preserving PostgreSQL precision.
    const target = version === null ? update : update.eq("updated_at", version);
    const { data, error } = await target
      .select("id, updated_at")
      .maybeSingle<{ id: string; updated_at: string }>();

    if (error) return { status: "error", code: "unexpected" };
    if (!data)
      return {
        status: "error",
        code: version === null ? "unexpected" : "conflict",
      };

    revalidatePath("/profile");
    return version === null
      ? { status: "success" }
      : { status: "success", version: data.updated_at };
  } catch {
    return { status: "error", code: "unexpected" };
  }
}
