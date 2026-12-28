export type Profile = {
  display_name: string | null;
  avatar_url: string | null;
  updated_at: string;
};

export type ProfileActionState =
  | { status: "idle" }
  | { status: "success"; version?: string }
  | {
      status: "error";
      code: "validation" | "unauthorized" | "conflict" | "unexpected";
      fieldErrors?: { displayName?: string[]; avatarUrl?: string[] };
    };
