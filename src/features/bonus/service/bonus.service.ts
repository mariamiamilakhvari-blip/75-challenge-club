import { UserDocument } from '@/features/auth/schema/user.schema';
import { bonusRepository, BonusCompletionUpdate } from '@/features/bonus/repository/bonus.repository';
import { BonusCompletionDocument } from '@/features/bonus/schema/bonus-completion.schema';
import { BonusBadge, BonusJournal, TodayBonus, UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { BONUS_PHOTO_MAX_BYTES } from '@/shared/const/bonus-limits.const';
import { BONUS_CHALLENGES, BonusDefinition } from '@/shared/const/bonus.const';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';
import { Locale } from '@/shared/const/locale.const';
import { i18n } from '@/shared/lib/i18n';
import { ServiceResult } from '@/shared/types/common';
import { subscriptionGuard } from '@/shared/utils/access';
import {
  bonusState,
  BonusProgress,
  bonusWithJournalField,
  daysUntilNextBonus,
  getBonus,
  isOpen,
  isUnlocked,
  lastOpenDate,
  totalMinutes,
  unlockDate,
  unlockedBonuses,
  windowDates,
} from '@/shared/utils/bonus';
import { dayNumber } from '@/shared/utils/streak';

const DATA_URL_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/;

export const photoUrl = (photoId: { toString(): string } | null | undefined): string | null =>
  photoId ? `/api/bonuses/photos/${photoId.toString()}` : null;

export const toProgress = (doc: BonusCompletionDocument | undefined | null): BonusProgress | null =>
  doc ? { completedAt: doc.completedAt ?? null, dates: [...doc.dates] } : null;

export const minutesOf = (doc: BonusCompletionDocument | undefined | null) => (doc?.minutes ?? []).map((m) => ({ date: m.date, minutes: m.minutes }));

// bonus texts are translated here, never shipped to the browser ahead of time
export const textOf = (bonus: BonusDefinition, locale: Locale) =>
  i18n.bonusText(locale, bonus.key) ?? { title: bonus.key, description: '', enjoy: '', grow: '', question: '', tip: null, safety: null };

export function toUnlockedBonus(
  bonus: BonusDefinition,
  streakStart: string,
  today: string,
  doc: BonusCompletionDocument | null | undefined,
  locale: Locale,
  savedLetter: string | null = null
): UnlockedBonus {
  const dates = new Set(doc?.dates ?? []);
  const text = textOf(bonus, locale);
  const minutes = bonus.logsMinutes ? minutesOf(doc) : [];
  return {
    key: bonus.key,
    emoji: bonus.emoji,
    title: text.title,
    description: text.description,
    enjoy: text.enjoy,
    grow: text.grow,
    question: text.question,
    tip: text.tip,
    safety: text.safety,
    kind: bonus.kind,
    state: bonusState(bonus, streakStart, today, toProgress(doc)),
    unlockDay: bonus.day,
    unlockDate: unlockDate(streakStart, bonus),
    lastOpenDate: lastOpenDate(streakStart, bonus),
    requiredCount: bonus.requiredCount,
    tracker: bonus.kind === 'streak' ? windowDates(streakStart, bonus).map((date) => dates.has(date)) : [],
    checkedToday: bonus.kind === 'streak' ? dates.has(today) : Boolean(doc?.completedAt),
    comment: doc?.comment ?? '',
    photoUrl: photoUrl(doc?.photoId),
    journal: { reflection: doc?.reflection ?? '', letter: doc?.letter ?? '', goal: doc?.goal ?? '' },
    journalFields: [...bonus.journalFields],
    savedLetter: bonus.showsLetter ? savedLetter || null : null,
    logsMinutes: bonus.logsMinutes,
    minutes,
    minutesToday: minutes.find((m) => m.date === today)?.minutes ?? 0,
    minutesTotal: totalMinutes(minutes),
    teamPlan: bonus.teamPlan,
  };
}

/** One badge per bonus ever completed (any attempt), in list order. Never includes unreached bonuses. */
export function badgesFrom(docs: BonusCompletionDocument[], locale: Locale): BonusBadge[] {
  const done = new Set(docs.filter((doc) => doc.completedAt).map((doc) => doc.bonusKey));
  return BONUS_CHALLENGES.filter((bonus) => done.has(bonus.key)).map((bonus) => ({
    key: bonus.key,
    emoji: bonus.emoji,
    title: textOf(bonus, locale).title,
  }));
}

const letterOf = (current: Map<string, BonusCompletionDocument>): string => {
  const letterBonus = bonusWithJournalField('letter');
  return (letterBonus && current.get(letterBonus.key)?.letter) || '';
};

/** Day 75 journal: the Day 15 letter, every reflection answer and the next-75-days goal of this attempt. Private. */
export function journalFrom(current: Map<string, BonusCompletionDocument>, locale: Locale): BonusJournal {
  const goalBonus = bonusWithJournalField('goal');
  return {
    letter: letterOf(current),
    reflections: BONUS_CHALLENGES.flatMap((bonus) => {
      const answer = current.get(bonus.key)?.reflection ?? '';
      if (!answer) return [];
      const text = textOf(bonus, locale);
      return [{ key: bonus.key, emoji: bonus.emoji, title: text.title, question: text.question, answer }];
    }),
    goal: (goalBonus && current.get(goalBonus.key)?.goal) || '',
  };
}

const currentAttempt = (docs: BonusCompletionDocument[], streakStart: string) =>
  new Map(docs.filter((doc) => doc.attemptStart === streakStart).map((doc) => [doc.bonusKey, doc]));

/** Today's bonus data. Only unlocked bonuses of the current attempt are included. */
export async function buildTodayBonus(user: UserDocument, today: string, locale: Locale): Promise<TodayBonus> {
  const streakStart = user.streakStart ?? '';
  const docs = await bonusRepository.findByUser(user._id.toString());
  const current = currentAttempt(docs, streakStart);
  const finished = Boolean(streakStart) && dayNumber(streakStart, today) >= CHALLENGE_LENGTH_DAYS;

  return {
    attemptId: streakStart,
    open: unlockedBonuses(streakStart, today)
      .filter((bonus) => isOpen(bonus, streakStart, today))
      .map((bonus) => toUnlockedBonus(bonus, streakStart, today, current.get(bonus.key), locale, letterOf(current))),
    nextInDays: daysUntilNextBonus(streakStart, today),
    badges: badgesFrom(docs, locale),
    journal: finished ? journalFrom(current, locale) : null,
  };
}

export async function getBadgesService(userId: string, locale: Locale): Promise<ServiceResult<BonusBadge[]>> {
  return { data: badgesFrom(await bonusRepository.findByUser(userId), locale), status: 200 };
}

async function savePhoto(userId: string, dataUrl: string | undefined): Promise<string | null | 'TOO_LARGE'> {
  if (!dataUrl) return null;
  const match = DATA_URL_PATTERN.exec(dataUrl);
  if (!match) return null;
  const data = Buffer.from(match[2], 'base64');
  if (data.length > BONUS_PHOTO_MAX_BYTES) return 'TOO_LARGE';
  return bonusRepository.createPhoto(userId, match[1], data);
}

export type OwnBonus = { streakStart: string; today: string; bonus: BonusDefinition; doc: BonusCompletionDocument | null };

/**
 * The viewer's own unlocked bonus, behind the same checks as daily check-ins.
 * Unknown, not yet unlocked (and, with `mustBeOpen`, closed) bonuses all look the same: 404.
 */
export async function loadOwnBonus(
  userId: string,
  key: string,
  now: Date,
  mustBeOpen: boolean
): Promise<{ ok: true; value: OwnBonus } | { ok: false; error: ServiceResult<never> }> {
  const found = await profileRepository.findById(userId);
  if (!found) return { ok: false, error: { data: { error: 'NOT_FOUND' }, status: 404 } };
  if (!found.published) return { ok: false, error: { data: { error: 'NOT_PUBLISHED' }, status: 403 } };
  const locked = subscriptionGuard(found, now);
  if (locked) return { ok: false, error: locked };

  const { user, today } = await syncStreak(found);
  const streakStart = user.streakStart ?? '';
  const bonus = getBonus(key);
  const reachable = bonus && (mustBeOpen ? isOpen(bonus, streakStart, today) : isUnlocked(streakStart, today, bonus));
  if (!bonus || !reachable) return { ok: false, error: { data: { error: 'NOT_FOUND' }, status: 404 } };

  const doc = await bonusRepository.findOne(userId, streakStart, key);
  return { ok: true, value: { streakStart, today, bonus, doc } };
}

async function savedLetterFor(userId: string, streakStart: string, bonus: BonusDefinition): Promise<string | null> {
  const letterBonus = bonusWithJournalField('letter');
  if (!bonus.showsLetter || !letterBonus) return null;
  return (await bonusRepository.findOne(userId, streakStart, letterBonus.key))?.letter || null;
}

export async function respond(
  userId: string,
  { streakStart, today, bonus, doc }: OwnBonus,
  update: BonusCompletionUpdate,
  locale: Locale
): Promise<ServiceResult<UnlockedBonus>> {
  await bonusRepository.upsert(userId, streakStart, bonus.key, update);
  // a new photo id arrives as a string; the earlier one (if any) stays from `doc`
  const saved = { ...doc, ...update } as BonusCompletionDocument;
  const letter = await savedLetterFor(userId, streakStart, bonus);
  return { data: toUnlockedBonus(bonus, streakStart, today, saved, locale, letter), status: 200 };
}

export async function checkInBonusService(
  userId: string,
  key: string,
  input: BonusCheckInType,
  locale: Locale,
  now: Date = new Date()
): Promise<ServiceResult<UnlockedBonus>> {
  const loaded = await loadOwnBonus(userId, key, now, true);
  if (!loaded.ok) return loaded.error;
  const { streakStart, today, bonus, doc } = loaded.value;

  const state = bonusState(bonus, streakStart, today, toProgress(doc));
  if (state === 'completed') return { data: { error: 'ALREADY_DONE' }, status: 409 };
  if (state === 'missed') return { data: { error: 'BONUS_MISSED' }, status: 409 };
  if (bonus.kind === 'streak' && doc?.dates.includes(today)) return { data: { error: 'ALREADY_DONE' }, status: 409 };

  const photoId = await savePhoto(userId, input.photo);
  if (photoId === 'TOO_LARGE') return { data: { error: 'PHOTO_TOO_LARGE' }, status: 413 };

  const dates = bonus.kind === 'streak' ? [...(doc?.dates ?? []), today] : [...(doc?.dates ?? [])];
  const finished = bonus.kind === 'single' || dates.length >= bonus.requiredCount;
  const update = {
    dates,
    completedAt: finished ? now : null,
    comment: input.comment?.trim() || doc?.comment || '',
    ...(photoId ? { photoId } : {}),
  };
  return respond(userId, loaded.value, update, locale);
}
