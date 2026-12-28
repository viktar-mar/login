"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/features/auth/components/submit-button";
import { updateProfileAction } from "@/features/profile/actions";
import type { Profile, ProfileActionState } from "@/features/profile/types";
import { useDictionary } from "@/i18n/provider";

const initialState: ProfileActionState = { status: "idle" };

export function ProfileForm({
  profile,
  owner,
}: {
  profile: Profile;
  owner: string;
}) {
  const { dictionary } = useDictionary();
  const baseId = useId();
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  // An unrelated server render must not advance the version of an unsaved draft.
  const [version, setVersion] = useState(profile.updated_at);
  const [edited, setEdited] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (previous: ProfileActionState, data: FormData) => {
      const result = await updateProfileAction(previous, data);
      if (result.status === "success") {
        if (result.version) setVersion(result.version);
        setDisplayName((value) => value.trim());
        setAvatarUrl((value) => value.trim());
      }
      setEdited(false);
      return result;
    },
    initialState,
  );
  const errors = state.status === "error" ? state.fieldErrors : undefined;
  const nameError = errors?.displayName
    ? errors.displayName.includes("too_long")
      ? dictionary.validation.displayNameTooLong
      : dictionary.validation.displayNameRequired
    : undefined;
  const avatarError = errors?.avatarUrl
    ? dictionary.validation.avatarUrlInvalid
    : undefined;
  const nameId = `${baseId}-name`;
  const avatarId = `${baseId}-avatar`;

  return (
    <form
      action={formAction}
      onChange={() => setEdited(true)}
      className="space-y-5"
      aria-label={dictionary.profile.title}
    >
      <input type="hidden" name="expectedOwner" value={owner} />
      <input type="hidden" name="expectedVersion" value={version} />
      {state.status === "success" && !edited && !pending ? (
        <Alert role="status">{dictionary.profile.saved}</Alert>
      ) : null}
      {state.status === "error" ? (
        <Alert variant="destructive">
          {state.code === "unauthorized" ? (
            <>
              <p>{dictionary.errors.unauthorized}</p>
              <Link
                className="underline underline-offset-4"
                href="/login?next=%2Fprofile"
              >
                {dictionary.auth.signIn}
              </Link>
            </>
          ) : state.code === "conflict" ? (
            dictionary.profile.conflict
          ) : state.code === "validation" ? (
            dictionary.validation.reviewFields
          ) : (
            dictionary.errors.generic
          )}
        </Alert>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor={nameId}>{dictionary.profile.displayName}</Label>
        <Input
          id={nameId}
          name="displayName"
          readOnly={pending}
          autoComplete="nickname"
          required
          maxLength={100}
          value={displayName}
          onChange={(event) => setDisplayName(event.currentTarget.value)}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${nameId}-error` : undefined}
        />
        {nameError ? (
          <p id={`${nameId}-error`} className="text-destructive text-sm">
            {nameError}
          </p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor={avatarId}>{dictionary.profile.avatarUrl}</Label>
        <Input
          id={avatarId}
          name="avatarUrl"
          readOnly={pending}
          type="url"
          maxLength={2048}
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.currentTarget.value)}
          aria-invalid={avatarError ? true : undefined}
          aria-describedby={avatarError ? `${avatarId}-error` : undefined}
        />
        {avatarError ? (
          <p id={`${avatarId}-error`} className="text-destructive text-sm">
            {avatarError}
          </p>
        ) : null}
      </div>
      <SubmitButton>{dictionary.profile.save}</SubmitButton>
    </form>
  );
}
