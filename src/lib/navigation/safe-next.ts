const controlCharacterPattern = /[\u0000-\u001F\u007F]/;
const localOrigin = "https://local.invalid";

export function safeNextPath(
  value: string | null | undefined,
  fallback: string,
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    controlCharacterPattern.test(value)
  ) {
    return fallback;
  }

  // Normalizing dot segments can turn a local path into one starting with //.
  const url = new URL(value, localOrigin);
  if (
    url.origin !== localOrigin ||
    url.pathname.startsWith("//") ||
    /%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(url.pathname)
  ) {
    return fallback;
  }
  return url.pathname + url.search + url.hash;
}
