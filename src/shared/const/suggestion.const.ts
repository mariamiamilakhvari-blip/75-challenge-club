import { Locale } from '@/shared/const/locale.const';

// suggestions cover optional challenges only; the 5 required ones are always included
export const MIN_SUGGESTIONS = 2;

export const MAX_SUGGESTIONS = 3;

export const MAX_REASON_LENGTH = 80;

export const SUGGESTION_CACHE_TTL_MS = 10 * 60 * 1000;

export const ALWAYS_SUGGESTED_KEYS = ['sleep'];

export const FALLBACK_FILLER_KEYS = ['meditate', 'doomscroll', 'skill', 'no-alcohol'];

export const INTEREST_CHALLENGE_MAP: Record<string, string> = {
  Fitness: 'sleep',
  Running: 'sleep',
  Yoga: 'meditate',
  Dancing: 'meditate',
  Mindfulness: 'meditate',
  Nature: 'meditate',
  Books: 'doomscroll',
  Movies: 'doomscroll',
  Languages: 'skill',
  Tech: 'skill',
  Art: 'skill',
  Music: 'skill',
  Cooking: 'no-alcohol',
  Travel: 'skill',
  Volunteering: 'doomscroll',
};

// language the AI writes its reasons in (fallback reasons: messages/*.json → ai.fallbackReasons)
export const PROMPT_LANGUAGES: Record<Locale, string> = {
  ka: 'Georgian (ქართული), natural and friendly, informal "შენ"',
  en: 'English',
};
