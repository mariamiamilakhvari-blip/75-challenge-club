import { DEFAULT_LOCALE, FOREIGN_LOCALE, Locale, LOCALE_COOKIE, LOCALES } from '@/shared/const/locale.const';

type LocaleRequest = {
  cookies: { get(name: string): { value: string } | undefined };
  headers: { get(name: string): string | null };
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** A saved preference (cookie / profile) as a supported locale, or null when missing or unknown. */
export function parseLocale(value: string | null | undefined): Locale | null {
  return isLocale(value) ? value : null;
}

/**
 * First visit (no saved choice): Georgian when the browser lists Georgian, or sends nothing;
 * English for every other browser language.
 */
export function detectLocale(acceptLanguage: string | null | undefined): Locale {
  const header = acceptLanguage?.trim();
  if (!header || header === '*') return DEFAULT_LOCALE;
  const tags = header.split(',').map((part) => part.split(';')[0].trim().toLowerCase());
  return tags.some((tag) => tag === 'ka' || tag.startsWith('ka-')) ? DEFAULT_LOCALE : FOREIGN_LOCALE;
}

/** Saved choice wins; otherwise browser detection. */
export function resolveLocale(saved: string | null | undefined, acceptLanguage: string | null | undefined): Locale {
  return parseLocale(saved) ?? detectLocale(acceptLanguage);
}

/** The UI language of an API request: same rule as pages (cookie, else Accept-Language). */
export function localeFromRequest(req: LocaleRequest): Locale {
  return resolveLocale(req.cookies.get(LOCALE_COOKIE)?.value, req.headers.get('accept-language'));
}
