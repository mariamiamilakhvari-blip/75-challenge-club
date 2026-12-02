export const LOCALES = ['ka', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

// Georgian is the product's home language; first-time visitors whose browser doesn't ask for it get English
export const DEFAULT_LOCALE: Locale = 'ka';

export const FOREIGN_LOCALE: Locale = 'en';

export const LOCALE_COOKIE = 'NEXT_LOCALE';

export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// switcher labels are always shown in their own language
export const LOCALE_LABELS: Record<Locale, string> = {
  ka: 'ქართ',
  en: 'ENG',
};

// message namespaces that never reach the browser (bonus secrets, SEO, AI prompt texts)
export const SERVER_ONLY_NAMESPACES = ['bonuses', 'meta', 'ai'] as const;

// 0 = Monday ... 6 = Sunday, used as translation keys under `weekdays`
export const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
