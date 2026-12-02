import { UserDocument } from '@/features/auth/schema/user.schema';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { planRepository } from '@/features/team/repository/plan.repository';
import { TeamComment, TeamPlan } from '@/features/team/types/team.types';
import { Locale } from '@/shared/const/locale.const';
import { PLAN_FEED_DAYS } from '@/shared/const/plan.const';
import { i18n } from '@/shared/lib/i18n';
import { getBonus, isUnlocked } from '@/shared/utils/bonus';
import { bonusKeyFromPlan, isJoinablePlan } from '@/shared/utils/plan-rules';

const MS_PER_DAY = 86_400_000;

// stored title (presets are re-translated by key on the client); the key when nobody has it anymore
export function challengeTitle(members: UserDocument[], key: string): string {
  for (const member of members) {
    const found = member.challenges.find((c) => c.key === key);
    if (found) return found.title;
  }
  return key;
}

export async function buildComments(viewerId: string, members: UserDocument[], since: string): Promise<TeamComment[]> {
  const nameById = new Map(members.map((m) => [m._id.toString(), m.name]));
  const checkIns = await checkInRepository.findCommentedByUsersSince([...nameById.keys()], since);

  const unknownJoiners = [...new Set(checkIns.flatMap((c) => c.joiners.map((j) => j.toString())))].filter(
    (id) => !nameById.has(id)
  );
  const extra = unknownJoiners.length > 0 ? await profileRepository.findByIds(unknownJoiners) : [];
  extra.forEach((u) => nameById.set(u._id.toString(), u.name));

  // exceptions (monthly cheat / drink) are never shown in the feed
  return checkIns
    .filter((c) => !c.exception)
    .map((c) => {
      const ownerId = c.userId.toString();
      const joinerIds = c.joiners.map((j) => j.toString());
      return {
        id: c._id.toString(),
        userId: ownerId,
        userName: nameById.get(ownerId) ?? 'Someone',
        challengeKey: c.challengeKey,
        challengeTitle: challengeTitle(members, c.challengeKey),
        comment: c.comment ?? '',
        date: c.date,
        joiners: joinerIds.map((id) => ({ id, name: nameById.get(id) ?? 'Someone' })),
        joinedByMe: joinerIds.includes(viewerId),
        isMine: ownerId === viewerId,
      };
    });
}

export async function buildPlans(viewerId: string, teamId: string, members: UserDocument[], now: Date, locale: Locale): Promise<TeamPlan[]> {
  const since = new Date(now.getTime() - PLAN_FEED_DAYS * MS_PER_DAY);
  const plans = await planRepository.findByTeamSince(teamId, since);
  const nameById = new Map(members.map((m) => [m._id.toString(), m.name]));
  const nameOf = (id: string) => nameById.get(id) ?? i18n.text(locale, 'team.formerTeammate');

  return plans.map((plan) => {
    const ownerId = plan.userId.toString();
    const joinerIds = plan.joiners.map((j) => j.toString());
    return {
      id: plan._id.toString(),
      userId: ownerId,
      userName: nameOf(ownerId),
      isMine: ownerId === viewerId,
      challengeKey: plan.challengeKey,
      challengeTitle: challengeTitle(members, plan.challengeKey),
      details: {
        place: plan.place ?? '',
        when: plan.when ?? '',
        activity: plan.activity ?? '',
        book: plan.book ?? '',
        author: plan.author ?? '',
        note: plan.note ?? '',
      },
      createdAt: new Date(plan.createdAt).toISOString(),
      joinable: isJoinablePlan(plan.challengeKey),
      joiners: joinerIds.map((id) => ({ id, name: nameOf(id) })),
      joinedByMe: joinerIds.includes(viewerId),
      replies: plan.replies.map((reply) => {
        const replierId = reply.userId.toString();
        return {
          id: reply._id.toString(),
          userId: replierId,
          userName: nameOf(replierId),
          text: reply.text,
          createdAt: new Date(reply.createdAt).toISOString(),
          isMine: replierId === viewerId,
        };
      }),
    };
  });
}

/**
 * Bonus "team session" plans: hidden from a viewer who hasn't reached that bonus in their own attempt
 * (the bonus stays a surprise), titled with the bonus name for everyone else.
 */
export function withBonusPlans(plans: TeamPlan[], viewerStart: string, viewerToday: string, locale: Locale): TeamPlan[] {
  return plans.flatMap((plan) => {
    const bonusKey = bonusKeyFromPlan(plan.challengeKey);
    if (!bonusKey) return [plan];
    const bonus = getBonus(bonusKey);
    if (!bonus || !isUnlocked(viewerStart, viewerToday, bonus)) return [];
    return [{ ...plan, challengeTitle: `${bonus.emoji} ${i18n.bonusText(locale, bonusKey)?.title ?? bonusKey}` }];
  });
}
