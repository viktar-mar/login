import { cache } from "react";
import { cookies, headers } from "next/headers";
import { siteConfig } from "@/config/site";
import { dictionaries } from "./registry";
import type { Dictionary, Locale } from "./types";

export const localeCookieName = "auth-starter-locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(dictionaries, value);
}

function supportedLocale<T extends string>(
  value: string | undefined,
  supported: readonly T[],
) {
  const normalized = value?.trim().toLowerCase();

  return supported.find((locale) => locale.toLowerCase() === normalized);
}

// RFC 9110 weights range from 0 to 1 with up to three decimal places.
const languageRange =
  /^([a-z]{1,8}(?:-[a-z0-9]{1,8})*)(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i;

export function chooseLocale<T extends string>(
  cookieValue: string | undefined,
  acceptLanguage: string | null,
  supported: readonly T[],
  fallback: T,
): T {
  const fromCookie = supportedLocale(cookieValue, supported);

  if (fromCookie) {
    return fromCookie;
  }

  // Check enabled prefixes directly. Repeatedly shortening a long browser
  // range and joining its subtags would copy the same text many times.
  let selected = fallback;
  let bestWeight = 0;
  for (const entry of (acceptLanguage ?? "").split(",")) {
    const match = languageRange.exec(entry.trim());
    if (!match) continue;
    const tag = match[1].toLowerCase();
    const weight = Number(match[2] ?? 1);
    if (weight <= bestWeight) continue;

    let candidate: T | undefined;
    for (const locale of supported) {
      const prefix = locale.toLowerCase();
      if (
        (tag === prefix || tag.startsWith(prefix + "-")) &&
        (!candidate || locale.length > candidate.length)
      )
        candidate = locale;
    }
    if (candidate) {
      selected = candidate;
      bestWeight = weight;
    }
  }

  return selected;
}

export const getRequestLocale = cache(async (): Promise<Locale> => {
  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ]);
  const fallback = siteConfig.locales.some(
    (locale) => locale === siteConfig.defaultLocale,
  )
    ? siteConfig.defaultLocale
    : siteConfig.locales[0];

  return chooseLocale(
    cookieStore.get(localeCookieName)?.value,
    requestHeaders.get("accept-language"),
    siteConfig.locales,
    fallback,
  );
});

export function getDictionary(locale: Locale): Dictionary {
  if (!isLocale(locale)) {
    throw new Error("No dictionary registered for the requested locale");
  }

  return dictionaries[locale];
}
