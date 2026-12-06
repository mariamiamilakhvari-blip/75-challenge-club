import { UserDocument } from '@/features/auth/schema/user.schema';
import { billingSummary } from '@/features/billing/service/billing.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { Profile, UserChallenge } from '@/features/profile/types/profile.types';
import { AboutYouType, UpdateChallengesType } from '@/features/profile/validations/profile.validation';
import { i18n } from '@/shared/lib/i18n';
import { ServiceResult } from '@/shared/types/common';
import { getPreset, missingRequired, normalizeDays } from '@/shared/utils/challenge-rules';
import { todayInTimezone } from '@/shared/utils/date';
import { displayDay } from '@/shared/utils/streak';

function needsAbout(user: UserDocument): boolean {
  const ageMissing = user.age === null || user.age === undefined;
  const cityMissing = !user.city || user.city.trim() === '';
  return ageMissing || cityMissing || user.interests.length === 0;
}

// Saved challenges that break the current rules: a required one is missing or days are invalid.
function needsChallengeFix(user: UserDocument): boolean {
  if (missingRequired(user.challenges.map((challenge) => challenge.key)).length > 0) return true;
  return user.challenges.some((challenge) => normalizeDays(challenge.key, [...challenge.days]) === null);
}

export function toProfile(user: UserDocument, day: number): Profile {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    age: user.age ?? null,
    city: user.city ?? '',
    interests: [...user.interests],
    timezone: user.timezone,
    challenges: user.challenges.map((challenge) => ({
      key: challenge.key,
      title: challenge.title,
      days: [...challenge.days],
    })),
    published: user.published,
    teamId: user.teamId ? user.teamId.toString() : null,
    day,
    needsAbout: needsAbout(user),
    missingRequired: missingRequired(user.challenges.map((challenge) => challenge.key)),
    needsChallengeFix: needsChallengeFix(user),
    billing: billingSummary(user),
    celebrations: user.celebrations ?? true,
    needsConsent: !user.termsAcceptedAt,
  };
}

function currentDay(user: UserDocument): number {
  return displayDay(user.streakStart ?? '', todayInTimezone(user.timezone));
}

type NormalizeError = 'INVALID_CHALLENGE' | 'INVALID_DAYS' | 'MISSING_REQUIRED';

type NormalizeResult = { ok: true; challenges: UserChallenge[] } | { ok: false; error: NormalizeError };

function normalizeChallenges(input: UpdateChallengesType): NormalizeResult {
  const seen = new Set<string>();
  const challenges: UserChallenge[] = [];

  for (const challenge of input.challenges) {
    if (seen.has(challenge.key)) continue;

    // only the fixed presets can be picked
    const preset = getPreset(challenge.key);
    if (!preset) return { ok: false, error: 'INVALID_CHALLENGE' };

    const days = normalizeDays(challenge.key, challenge.days);
    if (!days) return { ok: false, error: 'INVALID_DAYS' };

    // presets keep a canonical English title in the DB (the UI shows them by key, in the viewer's language)
    const title = i18n.challengeTitle('en', challenge.key) ?? challenge.title;
    challenges.push({ key: challenge.key, title, days });
    seen.add(challenge.key);
  }

  if (missingRequired(challenges.map((challenge) => challenge.key)).length > 0) {
    return { ok: false, error: 'MISSING_REQUIRED' };
  }
  return { ok: true, challenges };
}

export async function getMyProfileService(userId: string): Promise<ServiceResult<Profile>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const synced = await syncStreak(user);
  return { data: toProfile(synced.user, synced.day), status: 200 };
}

export async function updateChallengesService(
  userId: string,
  input: UpdateChallengesType
): Promise<ServiceResult<Profile>> {
  const normalized = normalizeChallenges(input);
  if (!normalized.ok) return { data: { error: normalized.error }, status: 400 };
  const { challenges } = normalized;

  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };

  await profileRepository.setChallenges(userId, challenges);
  // challenges were just validated against the current rules, so nothing needs fixing
  const profile = { ...toProfile(user, currentDay(user)), challenges, missingRequired: [], needsChallengeFix: false };
  return { data: profile, status: 200 };
}

export async function publishService(userId: string): Promise<ServiceResult<Profile>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (needsChallengeFix(user)) {
    return { data: { error: 'MISSING_REQUIRED' }, status: 400 };
  }

  const changes = user.streakStart
    ? { published: true }
    : { published: true, streakStart: todayInTimezone(user.timezone), lastEvaluated: '' };

  await profileRepository.updateById(userId, changes);
  const updated: UserDocument = { ...user, ...changes };
  return { data: toProfile(updated, currentDay(updated)), status: 200 };
}

export async function updateAboutService(
  userId: string,
  input: AboutYouType
): Promise<ServiceResult<Profile>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const about = {
    age: input.age,
    city: input.city.trim(),
    interests: Array.from(new Set(input.interests.map((interest) => interest.trim()))),
    timezone: input.timezone,
  };

  await profileRepository.setAbout(userId, about);
  const updated: UserDocument = { ...user, ...about };
  return { data: toProfile(updated, currentDay(updated)), status: 200 };
}

/** Saves the Terms of Use + Privacy Policy consent date (kept from the first time). */
export async function acceptTermsService(userId: string, now: Date = new Date()): Promise<ServiceResult<Profile>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (user.termsAcceptedAt) return { data: toProfile(user, currentDay(user)), status: 200 };

  await profileRepository.updateById(userId, { termsAcceptedAt: now });
  const updated: UserDocument = { ...user, termsAcceptedAt: now };
  return { data: toProfile(updated, currentDay(updated)), status: 200 };
}
