import { UserDocument } from '@/features/auth/schema/user.schema';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { publishService } from '@/features/profile/service/profile.service';
import { teamRepository } from '@/features/team/repository/team.repository';
import { addToTeam, leaveCurrentTeam } from '@/features/team/service/team.service';
import { InviteLink, InviteOutcome, InvitePreview, InviteStep, PublishResult } from '@/features/team/types/team.types';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';
import { INVITE_FULL_PARAM } from '@/shared/const/invite.const';
import { ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { ServiceResult } from '@/shared/types/common';
import { generateInviteCode, inviteUrl } from '@/shared/utils/invite';

/** The user's personal invite link; the code is created on first use and never changes. */
export async function getMyInviteService(userId: string): Promise<ServiceResult<InviteLink>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (user.inviteCode) return { data: { code: user.inviteCode, url: inviteUrl(user.inviteCode) }, status: 200 };

  await profileRepository.setInviteCodeIfMissing(userId, generateInviteCode());
  const saved = await profileRepository.findById(userId);
  if (!saved?.inviteCode) return { data: { error: 'INTERNAL_ERROR' }, status: 500 };
  return { data: { code: saved.inviteCode, url: inviteUrl(saved.inviteCode) }, status: 200 };
}

/** Inviter name + their team's members, for the public invite page. */
export async function getInvitePreviewService(code: string): Promise<ServiceResult<InvitePreview>> {
  const inviter = await profileRepository.findByInviteCode(code);
  if (!inviter) return { data: { error: 'INVALID_INVITE' }, status: 404 };

  const team = inviter.teamId ? await teamRepository.findById(inviter.teamId.toString()) : null;
  const members = team ? await profileRepository.findByIds(team.members.map((m) => m.toString())) : [inviter];
  return {
    data: {
      code,
      inviterName: inviter.name,
      members: members.map((m) => ({ id: m._id.toString(), name: m.name })),
      hasTeam: Boolean(team),
      full: (team?.members.length ?? 1) >= MAX_TEAM_SIZE,
    },
    status: 200,
  };
}

type AcceptResult = { outcome: InviteOutcome; teamId: string | null; inviterName: string };

/**
 * Puts the friend in the inviter's team: joins it if it has space ("full" otherwise),
 * or starts a new team of the two when the inviter has none. A friend already in
 * another team is only moved with `allowSwitch` (they confirmed); otherwise "confirm".
 * Progress (Day, check-ins, allowances, bonuses, badges, photos) stays with each user.
 */
export async function acceptInviteService(userId: string, code: string, allowSwitch = false): Promise<ServiceResult<AcceptResult>> {
  const inviter = await profileRepository.findByInviteCode(code);
  if (!inviter) return { data: { error: 'INVALID_INVITE' }, status: 404 };
  const friend = await profileRepository.findById(userId);
  if (!friend) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const inviterName = inviter.name;
  if (inviter._id.toString() === userId) return { data: { outcome: 'own', teamId: null, inviterName }, status: 200 };

  const inviterTeamId = inviter.teamId ? inviter.teamId.toString() : null;
  const friendTeamId = friend.teamId ? friend.teamId.toString() : null;
  if (inviterTeamId && inviterTeamId === friendTeamId) return { data: { outcome: 'joined', teamId: inviterTeamId, inviterName }, status: 200 };

  const team = inviterTeamId ? await teamRepository.findById(inviterTeamId) : null;
  if (team && team.members.length >= MAX_TEAM_SIZE) return { data: { outcome: 'full', teamId: null, inviterName }, status: 200 };
  if (friendTeamId && !allowSwitch) return { data: { outcome: 'confirm', teamId: null, inviterName }, status: 200 };

  if (friendTeamId) await leaveCurrentTeam(friend, friendTeamId);
  if (team && inviterTeamId) {
    await addToTeam(friend, inviterTeamId);
    return { data: { outcome: 'joined', teamId: inviterTeamId, inviterName }, status: 200 };
  }

  const inviterId = inviter._id.toString();
  const teamId = await teamRepository.create([inviterId, userId]);
  await profileRepository.setTeamForUsers([inviterId, userId], teamId);
  await teamRepository.addEvent(teamId, { kind: 'joined', userId, name: friend.name, at: new Date() });
  return { data: { outcome: 'joined', teamId, inviterName }, status: 200 };
}

// where to send the friend after the invite is settled
export function inviteDestination(outcome: InviteOutcome | null): string {
  if (outcome === 'joined') return '/team';
  if (outcome === 'full') return `/discover?${INVITE_FULL_PARAM}=full`;
  return '/discover';
}

// next step for a settled invite; "confirm" keeps it pending until the friend answers
function stepFor(outcome: InviteOutcome, inviterName: string): InviteStep {
  if (outcome === 'confirm') return { next: null, confirmName: inviterName };
  if (outcome === 'own') return { next: null, confirmName: null };
  return { next: inviteDestination(outcome), confirmName: null };
}

type StartResult = InviteStep & { remember: boolean };

/**
 * Friend tapped "Join" on the invite page. Not signed in → remember the code and sign up
 * (or sign in). Signed in but not set up → remember it and finish onboarding. Set up →
 * join right now, or ask first when they are in another team.
 */
export async function startInviteService(userId: string | null, code: string): Promise<ServiceResult<StartResult>> {
  const inviter = await profileRepository.findByInviteCode(code);
  if (!inviter) return { data: { error: 'INVALID_INVITE' }, status: 404 };
  if (!userId) return { data: { remember: true, next: '/sign-up', confirmName: null }, status: 200 };

  const user: UserDocument | null = await profileRepository.findById(userId);
  if (!user) return { data: { remember: true, next: '/sign-up', confirmName: null }, status: 200 };
  if (!user.published) return { data: { remember: true, next: ONBOARDING_ROUTE, confirmName: null }, status: 200 };

  const accepted = await acceptInviteService(userId, code);
  if ('error' in accepted.data) return { data: accepted.data, status: accepted.status };
  const { outcome, inviterName } = accepted.data;
  return { data: { remember: outcome === 'confirm', ...stepFor(outcome, inviterName) }, status: 200 };
}

type ResumeResult = InviteStep & { clear: boolean };

/**
 * After signing in with an existing account: settle the remembered invite. Not set up yet
 * → keep it for onboarding. In another team → ask (keep it). Otherwise join and forget it.
 */
export async function resumeInviteService(userId: string, code: string): Promise<ServiceResult<ResumeResult>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { clear: true, next: null, confirmName: null }, status: 200 };
  if (!user.published) return { data: { clear: false, next: null, confirmName: null }, status: 200 };

  const accepted = await acceptInviteService(userId, code);
  if ('error' in accepted.data) return { data: { clear: true, next: null, confirmName: null }, status: 200 };
  const { outcome, inviterName } = accepted.data;
  return { data: { clear: outcome !== 'confirm', ...stepFor(outcome, inviterName) }, status: 200 };
}

/** Answer to "Leave your current team and join {name}'s team?". */
export async function confirmInviteService(userId: string, code: string, join: boolean): Promise<ServiceResult<InviteStep>> {
  if (!join) return { data: { next: null, confirmName: null }, status: 200 };
  const accepted = await acceptInviteService(userId, code, true);
  if ('error' in accepted.data) return { data: accepted.data, status: accepted.status };
  return { data: stepFor(accepted.data.outcome, accepted.data.inviterName), status: 200 };
}

/** Publishes the profile, then settles a remembered invite (if any) so the friend lands in the team. */
export async function publishWithInviteService(userId: string, code: string | null): Promise<ServiceResult<PublishResult>> {
  const published = await publishService(userId);
  if ('error' in published.data) return { data: published.data, status: published.status };
  const profile = published.data;
  if (!code) return { data: { ...profile, invite: null, next: inviteDestination(null) }, status: 200 };

  // finishing onboarding is the answer itself: a friend in another team moves over
  const accepted = await acceptInviteService(userId, code, true);
  // a broken or stale code never blocks publishing
  if ('error' in accepted.data) return { data: { ...profile, invite: null, next: inviteDestination(null) }, status: 200 };
  const { outcome, teamId } = accepted.data;
  return {
    data: { ...profile, teamId: teamId ?? profile.teamId, invite: outcome, next: inviteDestination(outcome) },
    status: 200,
  };
}
