import { UserDocument } from '@/features/auth/schema/user.schema';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { keepPresets } from '@/shared/utils/challenge-rules';
import { addDays, todayInTimezone } from '@/shared/utils/date';
import { buildDoneByDate, displayDay, evaluateStreak, firstOfMonth } from '@/shared/utils/streak';

export type SyncedStreak = {
  user: UserDocument;
  today: string;
  day: number;
};

/**
 * Removes challenges that are no longer offered (legacy custom ones) and saves
 * the rest unchanged. The streak start is not touched, so the day counter stays.
 */
async function dropRetiredChallenges(user: UserDocument): Promise<UserDocument> {
  const challenges = keepPresets(user.challenges);
  if (challenges.length === user.challenges.length) return user;
  const id = user._id.toString();
  await profileRepository.setChallenges(id, challenges.map((c) => ({ key: c.key, title: c.title, days: [...c.days] })));
  return (await profileRepository.findById(id)) ?? user;
}

/**
 * Lazily evaluates missed days since last evaluation and persists the
 * new streak start. Never touches team membership.
 */
export async function syncStreak(stored: UserDocument): Promise<SyncedStreak> {
  const user = await dropRetiredChallenges(stored);
  const today = todayInTimezone(user.timezone);
  const yesterday = addDays(today, -1);

  if (!user.published || !user.streakStart || (user.lastEvaluated ?? '') >= yesterday) {
    return { user, today, day: displayDay(user.streakStart ?? '', today) };
  }

  const from = user.lastEvaluated ? addDays(user.lastEvaluated, 1) : user.streakStart;
  // fetch from the 1st of the month so earlier monthly exceptions are counted
  const checkIns = await checkInRepository.findByUserBetween(user._id.toString(), firstOfMonth(from), yesterday);
  const doneByDate = buildDoneByDate(checkIns);

  const result = evaluateStreak({
    streakStart: user.streakStart,
    lastEvaluated: user.lastEvaluated ?? '',
    today,
    challenges: user.challenges,
    doneByDate,
  });

  await profileRepository.updateById(user._id.toString(), result);
  const updated = { ...user, ...result };
  return { user: updated, today, day: displayDay(result.streakStart, today) };
}
