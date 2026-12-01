import { UserDocument } from '@/features/auth/schema/user.schema';
import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { BonusCompletionDocument } from '@/features/bonus/schema/bonus-completion.schema';
import { BonusBadge, TeamBonus, TodayBonus, UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { BONUS_PHOTO_MAX_BYTES } from '@/shared/const/bonus-limits.const';
import { BONUS_CHALLENGES, BonusDefinition } from '@/shared/const/bonus.const';
import { Locale } from '@/shared/const/locale.const';
import { i18n } from '@/shared/lib/i18n';
import { ServiceResult } from '@/shared/types/common';
import { subscriptionGuard } from '@/shared/utils/access';
import {
  bonusState,
  BonusProgress,
  daysUntilNextBonus,
  getBonus,
  isOpen,
  isUnlocked,
  lastOpenDate,
  unlockDate,
  unlockedBonuses,
  windowDates,
} from '@/shared/utils/bonus';

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;
const DATA_URL_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/;

export const photoUrl = (photoId: { toString(): string } | null | undefined): string | null =>
  photoId ? `/api/bonuses/photos/${photoId.toString()}` : null;

const toProgress = (doc: BonusCompletionDocument | undefined | null): BonusProgress | null =>
  doc ? { completedAt: doc.completedAt ?? null, dates: [...doc.dates] } : null;

// bonus texts are translated here, never shipped to the browser ahead of time
const textOf = (bonus: BonusDefinition, locale: Locale) =>
  i18n.bonusText(locale, bonus.key) ?? { title: bonus.key, description: '', tip: null };

export function toUnlockedBonus(
  bonus: BonusDefinition,
  streakStart: string,
  today: string,
  doc: BonusCompletionDocument | null | undefined,
  locale: Locale
): UnlockedBonus {
  const dates = new Set(doc?.dates ?? []);
  const text = textOf(bonus, locale);
  return {
    key: bonus.key,
    emoji: bonus.emoji,
    title: text.title,
    description: text.description,
    tip: text.tip,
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

/** Today's bonus data. Only unlocked bonuses of the current attempt are included. */
export async function buildTodayBonus(user: UserDocument, today: string, locale: Locale): Promise<TodayBonus> {
  const streakStart = user.streakStart ?? '';
  const docs = await bonusRepository.findByUser(user._id.toString());
  const current = new Map(docs.filter((doc) => doc.attemptStart === streakStart).map((doc) => [doc.bonusKey, doc]));

  return {
    attemptId: streakStart,
    open: unlockedBonuses(streakStart, today)
      .filter((bonus) => isOpen(bonus, streakStart, today))
      .map((bonus) => toUnlockedBonus(bonus, streakStart, today, current.get(bonus.key), locale)),
    nextInDays: daysUntilNextBonus(streakStart, today),
    badges: badgesFrom(docs, locale),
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

export async function checkInBonusService(
  userId: string,
  key: string,
  input: BonusCheckInType,
  locale: Locale,
  now: Date = new Date()
): Promise<ServiceResult<UnlockedBonus>> {
  const found = await profileRepository.findById(userId);
  if (!found) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!found.published) return { data: { error: 'NOT_PUBLISHED' }, status: 403 };
  const locked = subscriptionGuard(found, now);
  if (locked) return locked;

  const { user, today } = await syncStreak(found);
  const streakStart = user.streakStart ?? '';
  const bonus = getBonus(key);
  // unknown, not yet unlocked and closed bonuses all look the same: nothing leaks
  if (!bonus || !isOpen(bonus, streakStart, today)) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const doc = await bonusRepository.findOne(userId, streakStart, key);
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
  await bonusRepository.upsert(userId, streakStart, key, update);

  const saved = { ...doc, ...update, photoId: photoId ?? doc?.photoId ?? null } as BonusCompletionDocument;
  return { data: toUnlockedBonus(bonus, streakStart, today, saved, locale), status: 200 };
}

type TeamMemberInput = { user: UserDocument; today: string };

/**
 * Bonuses currently open for the viewer, with each teammate's status.
 * Teammates who haven't reached a bonus in their own attempt show as locked, with no details.
 */
export async function buildTeamBonuses(viewer: TeamMemberInput, members: TeamMemberInput[], locale: Locale): Promise<TeamBonus[]> {
  const viewerStart = viewer.user.streakStart ?? '';
  const open = BONUS_CHALLENGES.filter((bonus) => isOpen(bonus, viewerStart, viewer.today));
  if (open.length === 0) return [];

  const docs = await bonusRepository.findByUsers(members.map((m) => m.user._id.toString()));
  return open.map((bonus) => ({
    key: bonus.key,
    emoji: bonus.emoji,
    title: textOf(bonus, locale).title,
    kind: bonus.kind,
    requiredCount: bonus.requiredCount,
    members: members.map(({ user, today }) => {
      const id = user._id.toString();
      const start = user.streakStart ?? '';
      if (!isUnlocked(start, today, bonus)) return { userId: id, status: 'locked' as const, progress: 0, comment: '', photoUrl: null };
      const doc = docs.find((d) => d.userId.toString() === id && d.attemptStart === start && d.bonusKey === bonus.key);
      return {
        userId: id,
        status: bonusState(bonus, start, today, toProgress(doc)),
        progress: bonus.kind === 'streak' ? (doc?.dates.length ?? 0) : doc?.completedAt ? 1 : 0,
        comment: doc?.comment ?? '',
        photoUrl: photoUrl(doc?.photoId),
      };
    }),
  }));
}

export async function getBonusPhotoService(
  viewerId: string,
  photoId: string
): Promise<ServiceResult<{ contentType: string; data: Buffer }>> {
  if (!OBJECT_ID_PATTERN.test(photoId)) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const photo = await bonusRepository.findPhoto(photoId);
  if (!photo) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const ownerId = photo.userId.toString();
  if (ownerId !== viewerId) {
    const [viewer, owner] = await Promise.all([profileRepository.findById(viewerId), profileRepository.findById(ownerId)]);
    const sameTeam = Boolean(viewer?.teamId && owner?.teamId && viewer.teamId.toString() === owner.teamId.toString());
    // other people's photos are invisible, not forbidden
    if (!sameTeam) return { data: { error: 'NOT_FOUND' }, status: 404 };
  }
  return { data: { contentType: photo.contentType, data: Buffer.from(photo.data) }, status: 200 };
}
