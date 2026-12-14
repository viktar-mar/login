import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-next";

describe("safeNextPath", () => {
  it("preserves encoded query values and fragments while normalizing the path", () => {
    expect(
      safeNextPath("/a/../profile?from=%2Fsettings#avatar", "/dashboard"),
    ).toBe("/profile?from=%2Fsettings#avatar");
  });

  it("preserves a local path with query parameters", () => {
    expect(safeNextPath("/profile?tab=account", "/dashboard")).toBe(
      "/profile?tab=account",
    );
  });

  it.each([
    "/a/..//other.example",
    "/%2e%2e//other.example",
    "/%2Fother.example",
    "/%5Cother.example",
    "/%0aexample",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "profile",
    "/profile\nlocation",
  ])("falls back instead of redirecting to an unsafe path: %s", (value) => {
    expect(safeNextPath(value, "/dashboard")).toBe("/dashboard");
  });
});
