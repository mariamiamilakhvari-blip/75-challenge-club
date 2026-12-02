import 'server-only';

import en from '@messages/en.json';
import ka from '@messages/ka.json';

import { Locale, SERVER_ONLY_NAMESPACES } from '@/shared/const/locale.const';

export type Messages = typeof en;

type ServerOnlyNamespace = (typeof SERVER_ONLY_NAMESPACES)[number];

export type ClientMessages = Omit<Messages, ServerOnlyNamespace>;

export type BonusText = {
  title: string;
  description: string;
  tip: string;
  grow: string;
  question: string;
  // short extra line under the description (e.g. "Sleep by 22:00.")
  note: string | null;
  safety: string | null;
};

type BonusEntry = { title: string; description: string; tip: string; grow: string; question: string; note?: string; safety?: string };

type MessageTree = { [key: string]: string | MessageTree };

// ka must have the same shape as en (also enforced by messages/messages.spec.ts)
const CATALOGS: Record<Locale, Messages> = { en, ka };

/**
 * The translation catalogs (messages/*.json), server side.
 * Bonus texts, SEO and AI texts never leave the server: clientMessages() strips them,
 * so a bonus stays a surprise until the API sends it, already translated.
 */
class I18nCatalog {
  messages(locale: Locale): Messages {
    return CATALOGS[locale];
  }

  clientMessages(locale: Locale): ClientMessages {
    const messages: Partial<Messages> = { ...CATALOGS[locale] };
    for (const namespace of SERVER_ONLY_NAMESPACES) delete messages[namespace];
    return messages as ClientMessages;
  }

  bonusText(locale: Locale, key: string): BonusText | null {
    const bonuses: Record<string, BonusEntry> = CATALOGS[locale].bonuses;
    const entry = bonuses[key];
    if (!entry) return null;
    return {
      title: entry.title,
      description: entry.description,
      tip: entry.tip,
      grow: entry.grow,
      question: entry.question,
      note: entry.note ?? null,
      safety: entry.safety ?? null,
    };
  }

  challengeTitle(locale: Locale, key: string): string | null {
    const challenges: Record<string, { title: string }> = CATALOGS[locale].challenges;
    return challenges[key]?.title ?? null;
  }

  challengeHint(locale: Locale, key: string): string | null {
    const challenges: Record<string, { hint: string }> = CATALOGS[locale].challenges;
    return challenges[key]?.hint ?? null;
  }

  /** A plain message by dot path (no ICU arguments), e.g. 'team.formerTeammate'; the path itself when missing. */
  text(locale: Locale, path: string): string {
    let node: string | MessageTree = CATALOGS[locale];
    for (const part of path.split('.')) {
      if (typeof node === 'string' || !(part in node)) return path;
      node = node[part];
    }
    return typeof node === 'string' ? node : path;
  }

  fallbackReason(locale: Locale, key: string): string {
    const reasons: Record<string, string> = CATALOGS[locale].ai.fallbackReasons;
    return reasons[key] ?? '';
  }
}

export const i18n = new I18nCatalog();
export { I18nCatalog };
