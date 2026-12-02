import { describe, expect, it } from 'vitest';

import { BONUS_CHALLENGES } from '@/shared/const/bonus.const';
import { CHALLENGES } from '@/shared/const/challenge.const';
import { LOCALES, SERVER_ONLY_NAMESPACES } from '@/shared/const/locale.const';
import { i18n } from '@/shared/lib/i18n';

describe('i18n catalog', () => {
  it('keeps server-only namespaces out of client messages', () => {
    for (const locale of LOCALES) {
      const client = i18n.clientMessages(locale);
      for (const namespace of SERVER_ONLY_NAMESPACES) expect(namespace in client).toBe(false);
      expect(client.common.tryAgain).toBe(i18n.messages(locale).common.tryAgain);
    }
  });

  it('does not change the full catalog when stripping', () => {
    i18n.clientMessages('en');
    expect(i18n.messages('en').bonuses).toBeDefined();
  });

  it('has every text for every bonus in every language', () => {
    for (const locale of LOCALES) {
      for (const bonus of BONUS_CHALLENGES) {
        const text = i18n.bonusText(locale, bonus.key);
        expect(text?.title, `${locale}: ${bonus.key}`).toBeTruthy();
        expect(text?.description, `${locale}: ${bonus.key}`).toBeTruthy();
        expect(text?.tip, `${locale}: ${bonus.key}`).toBeTruthy();
        expect(text?.grow, `${locale}: ${bonus.key}`).toBeTruthy();
        expect(text?.question, `${locale}: ${bonus.key}`).toBeTruthy();
        expect(Boolean(text?.note)).toBe(bonus.hasNote);
        expect(Boolean(text?.safety)).toBe(bonus.hasSafety);
      }
    }
  });

  it('returns null for unknown bonuses', () => {
    expect(i18n.bonusText('en', 'nope')).toBeNull();
  });

  it('has a title and hint for every preset challenge in every language', () => {
    for (const locale of LOCALES) {
      for (const challenge of CHALLENGES) {
        expect(i18n.challengeTitle(locale, challenge.key), `${locale}: ${challenge.key}`).toBeTruthy();
        expect(i18n.challengeHint(locale, challenge.key), `${locale}: ${challenge.key}`).toBeTruthy();
      }
    }
    expect(i18n.challengeTitle('ka', 'custom-walk-1234')).toBeNull();
  });

  it('reads plain messages by path', () => {
    expect(i18n.text('en', 'team.formerTeammate')).toBe('Former teammate');
    expect(i18n.text('ka', 'team.formerTeammate')).toBe('ყოფილი თანაგუნდელი');
    expect(i18n.text('en', 'team.nope')).toBe('team.nope');
    expect(i18n.text('en', 'team')).toBe('team');
  });

  it('translates fallback reasons and returns empty for unknown keys', () => {
    expect(i18n.fallbackReason('en', 'water')).toMatch(/daily win/);
    expect(i18n.fallbackReason('ka', 'water')).not.toBe(i18n.fallbackReason('en', 'water'));
    expect(i18n.fallbackReason('en', 'nope')).toBe('');
  });
});
