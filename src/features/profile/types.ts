export type Profile = {
  display_name: string | null;
  avatar_url: string | null;
};

export type ProfileActionState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      code: "validation" | "unauthorized" | "unexpected";
      fieldErrors?: { displayName?: string[]; avatarUrl?: string[] };
    };
