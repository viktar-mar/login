"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authConfig } from "@/config/auth";
import { getVerifiedIdentity } from "@/lib/auth/verified-identity";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  providerSchema,
  signupSchema,
  updatePasswordSchema,
} from "./schemas";
import {
  sendPasswordRecovery,
  signInWithOAuth,
  signInWithPassword,
  signOut,
  signUpWithPassword,
  updatePassword,
} from "./server/service";
import type { AuthActionState } from "./types";

type PreparedForm<T> =
  | { ok: true; client: SupabaseClient; input: T }
  | { ok: false; state: Extract<AuthActionState, { status: "error" }> };

async function prepareForm<T>(
  schema: z.ZodType<T>,
  formData: FormData,
  method: "email" | "oauth",
): Promise<PreparedForm<T>> {
  if (method === "email" && !authConfig.emailEnabled) {
    return {
      ok: false,
      state: { status: "error", code: "provider_unavailable" },
    };
  }

  if (
    !(formData instanceof FormData) ||
    ["provider", "email", "password", "confirmPassword", "captchaToken"].some(
      (name) => formData.getAll(name).length > 1,
    )
  ) {
    return { ok: false, state: { status: "error", code: "unexpected" } };
  }
  const fields = Object.fromEntries(formData);
  if (formData.getAll("next").length > 1) delete fields.next;
  const parsed = schema.safeParse(fields);
  if (!parsed.success) {
    // Only the invalid field names are used by the translated forms.
    const fieldErrors: Record<string, string[]> = {};
    for (const field of Object.keys(z.flattenError(parsed.error).fieldErrors)) {
      fieldErrors[field] = ["invalid"];
    }
    const code = fieldErrors.captchaToken
      ? "captcha_failed"
      : method === "oauth"
        ? "provider_unavailable"
        : "unexpected";
    return { ok: false, state: { status: "error", code, fieldErrors } };
  }

  const client = await getClient();
  if (!client)
    return { ok: false, state: { status: "error", code: "unexpected" } };
  return { ok: true, client, input: parsed.data };
}

async function getClient(): Promise<SupabaseClient | null> {
  try {
    return await createServerSupabaseClient();
  } catch {
    return null;
  }
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const form = await prepareForm(loginSchema, formData, "email");
  if (!form.ok) return form.state;
  const { client, input } = form;

  const result = await signInWithPassword(client, input);
  if (!result.ok) {
    return { status: "error", code: result.error };
  }

  redirect(result.data.redirectTo);
}

export async function signupAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const form = await prepareForm(signupSchema, formData, "email");
  if (!form.ok) return form.state;
  const { client, input } = form;

  const result = await signUpWithPassword(client, input);
  if (!result.ok) {
    return { status: "error", code: result.error };
  }

  if (result.data.status === "check_email") {
    return { status: "success", code: "check_email" };
  }

  redirect(result.data.redirectTo);
}

export async function forgotPasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const form = await prepareForm(forgotPasswordSchema, formData, "email");
  if (!form.ok) return form.state;
  const { client, input } = form;

  const result = await sendPasswordRecovery(client, input);
  return result.ok
    ? { status: "success", code: "recovery_sent" }
    : { status: "error", code: result.error };
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const form = await prepareForm(updatePasswordSchema, formData, "email");
  if (!form.ok) return form.state;
  const { client, input } = form;

  try {
    const identity = await getVerifiedIdentity(client, {
      requiredAuthMethod: "recovery",
    });
    if (!identity) {
      return { status: "error", code: "invalid_link" };
    }
  } catch {
    return { status: "error", code: "unexpected" };
  }

  const result = await updatePassword(client, input);
  if (!result.ok) {
    return { status: "error", code: result.error };
  }

  const signOutResult = await signOut(client, "global");
  if (!signOutResult.ok) {
    return { status: "error", code: "password_changed_signout_failed" };
  }

  redirect("/login");
}

export async function signOutAction(): Promise<AuthActionState> {
  return endSession("local");
}

export async function signOutEverywhereAction(): Promise<AuthActionState> {
  return endSession("global");
}

async function endSession(scope: "local" | "global"): Promise<AuthActionState> {
  const client = await getClient();
  if (!client) {
    return { status: "error", code: "unexpected" };
  }

  const result = await signOut(client, scope);
  if (!result.ok) {
    return { status: "error", code: result.error };
  }

  redirect("/login");
}

export async function oauthAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const form = await prepareForm(providerSchema, formData, "oauth");
  if (!form.ok) return form.state;
  const { client, input } = form;

  const result = await signInWithOAuth(client, input);
  if (!result.ok) {
    return { status: "error", code: result.error };
  }

  redirect(result.data.redirectTo);
}
