import { z } from "zod";

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, "required").max(100, "too_long"),
  avatarUrl: z
    .string()
    .trim()
    .max(2048, "invalid_url")
    .optional()
    .transform((value) => value || null)
    .refine((value) => {
      if (value === null) return true;
      // URL() repairs missing slashes and strips embedded line breaks.
      if (
        !/^https?:\/\/[^/\\]/i.test(value) ||
        /[\\\s\u0000-\u001f\u007f]/.test(value)
      )
        return false;
      try {
        const url = new URL(value);
        return (
          !url.username &&
          !url.password &&
          (url.protocol === "http:" || url.protocol === "https:")
        );
      } catch {
        return false;
      }
    }, "invalid_url"),
});

export type ProfileInput = z.infer<typeof profileSchema>;
