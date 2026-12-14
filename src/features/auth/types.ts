export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "weak_password"
  | "same_password"
  | "password_changed_signout_failed"
  | "rate_limited"
  | "captcha_failed"
  | "invalid_link"
  | "provider_unavailable"
  | "unexpected";

export type AuthActionState =
  | { status: "idle" }
  | { status: "success"; code: "check_email" | "recovery_sent" }
  | {
      status: "error";
      code: AuthErrorCode;
      fieldErrors?: Record<string, string[]>;
    };

export type AuthServiceResult<T = undefined> =
  | ([T] extends [undefined] ? { ok: true } : { ok: true; data: T })
  | { ok: false; error: AuthErrorCode };
