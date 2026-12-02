import { UserDocument } from '@/features/auth/schema/user.schema';
import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { BonusCompletionDocument } from '@/features/bonus/schema/bonus-completion.schema';
import { photoUrl, textOf, toProgress } from '@/features/bonus/service/bonus.service';
import { BonusBadge, TeamBonusData } from '@/features/bonus/types/bonus.types';
import { BONUS_CHALLENGES } from '@/shared/const/bonus.const';
import { Locale } from '@/shared/const/locale.const';
import { bonusState, isOpen, isUnlocked } from '@/shared/utils/bonus';
import { bonusPlanKey } from '@/shared/utils/plan-rules';

// a team badge needs a real team, not a member left on their own
const MIN_TEAM_FOR_BADGE = 2;

type TeamMemberInput = { user: UserDocument; today: string };

/** Bonuses every member has completed (any attempt). Everyone finished it, so nothing is revealed early. */
export function teamBadgesFrom(docs: BonusCompletionDocument[], memberIds: string[], locale: Locale): BonusBadge[] {
  if (memberIds.length < MIN_TEAM_FOR_BADGE) return [];
  return BONUS_CHALLENGES.filter((bonus) =>
    memberIds.every((id) => docs.some((d) => d.userId.toString() === id && d.bonusKey === bonus.key && d.completedAt))
  ).map((bonus) => ({ key: bonus.key, emoji: bonus.emoji, title: textOf(bonus, locale).title }));
}

/**
 * Bonuses currently open for the viewer, with each teammate's status, plus the team's shared badges.
 * Teammates who haven't reached a bonus in their own attempt show as locked, with no details.
 * Private journal answers are never included.
 */
export async function buildTeamBonuses(viewer: TeamMemberInput, members: TeamMemberInput[], locale: Locale): Promise<TeamBonusData> {
  const viewerStart = viewer.user.streakStart ?? '';
  const memberIds = members.map((m) => m.user._id.toString());
  const docs = memberIds.length > 0 ? await bonusRepository.findByUsers(memberIds) : [];
  const open = BONUS_CHALLENGES.filter((bonus) => isOpen(bonus, viewerStart, viewer.today));

  const bonuses = open.map((bonus) => ({
    key: bonus.key,
    emoji: bonus.emoji,
    title: textOf(bonus, locale).title,
    kind: bonus.kind,
    requiredCount: bonus.requiredCount,
    planKey: bonus.teamPlan ? bonusPlanKey(bonus.key) : null,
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
  return { bonuses, teamBadges: teamBadgesFrom(docs, memberIds, locale) };
}
