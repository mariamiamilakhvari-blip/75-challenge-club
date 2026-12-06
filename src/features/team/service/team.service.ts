import { UserDocument } from '@/features/auth/schema/user.schema';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { teamRepository } from '@/features/team/repository/team.repository';
import { TeamDocument } from '@/features/team/schema/team.schema';
import { DiscoverTargetType, ObjectIdSchema } from '@/features/team/validations/team.validation';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';
import { ServiceResult } from '@/shared/types/common';
import { subscriptionGuard } from '@/shared/utils/access';

/**
 * Takes the user out of their team. Their own progress (Day, check-ins, allowances,
 * bonuses, badges, photos) lives on the user, so nothing else changes. The rest of
 * the team gets a "left" notice; a team with nobody left is deleted.
 */
export async function leaveCurrentTeam(user: UserDocument, teamId: string): Promise<void> {
  const userId = user._id.toString();
  const team = await teamRepository.findById(teamId);
  await profileRepository.setTeamForUsers([userId], null);
  if (!team) return;

  const remaining = team.members.map((m) => m.toString()).filter((id) => id !== userId);
  if (remaining.length === 0) {
    await teamRepository.deleteById(teamId);
    return;
  }
  await teamRepository.removeMember(teamId, userId);
  await teamRepository.addEvent(teamId, { kind: 'left', userId, name: user.name, at: new Date() });
}

export async function addToTeam(user: UserDocument, teamId: string): Promise<void> {
  const userId = user._id.toString();
  await teamRepository.addMember(teamId, userId);
  await profileRepository.setTeamForUsers([userId], teamId);
  await teamRepository.addEvent(teamId, { kind: 'joined', userId, name: user.name, at: new Date() });
}

type JoinResult = ServiceResult<{ teamId: string }>;

// Swipe right on a team: join it now (leaving the current team, if any).
async function joinTeam(viewer: UserDocument, teamId: string): Promise<JoinResult> {
  const team = await teamRepository.findById(teamId);
  if (!team) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const viewerTeamId = viewer.teamId ? viewer.teamId.toString() : null;
  if (viewerTeamId === teamId) return { data: { teamId }, status: 200 };
  if (team.members.length >= MAX_TEAM_SIZE) return { data: { error: 'TEAM_FULL' }, status: 409 };

  if (viewerTeamId) await leaveCurrentTeam(viewer, viewerTeamId);
  await addToTeam(viewer, teamId);
  return { data: { teamId }, status: 200 };
}

/**
 * Swipe right on a person: team up now. Neither in a team → a new team of two.
 * One in a team → the other joins it (if it has space). Both in different teams → refused.
 */
async function teamUpWith(viewer: UserDocument, targetId: string): Promise<JoinResult> {
  const viewerId = viewer._id.toString();
  if (viewerId === targetId) return { data: { error: 'INVALID_TARGET' }, status: 400 };
  const target = await profileRepository.findById(targetId);
  if (!target || !target.published) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const viewerTeamId = viewer.teamId ? viewer.teamId.toString() : null;
  const targetTeamId = target.teamId ? target.teamId.toString() : null;
  if (viewerTeamId && viewerTeamId === targetTeamId) return { data: { teamId: viewerTeamId }, status: 200 };
  if (viewerTeamId && targetTeamId) return { data: { error: 'BOTH_IN_TEAMS' }, status: 409 };

  const existingId = viewerTeamId ?? targetTeamId;
  if (existingId) {
    const team = await teamRepository.findById(existingId);
    if (!team) return { data: { error: 'NOT_FOUND' }, status: 404 };
    if (team.members.length >= MAX_TEAM_SIZE) return { data: { error: 'TEAM_FULL' }, status: 409 };
    await addToTeam(viewerTeamId ? target : viewer, existingId);
    return { data: { teamId: existingId }, status: 200 };
  }

  const teamId = await teamRepository.create([targetId, viewerId]);
  await profileRepository.setTeamForUsers([targetId, viewerId], teamId);
  await teamRepository.addEvent(teamId, { kind: 'joined', userId: viewerId, name: viewer.name, at: new Date() });
  return { data: { teamId }, status: 200 };
}

export async function joinService(userId: string, target: DiscoverTargetType): Promise<JoinResult> {
  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!viewer.published) return { data: { error: 'NOT_PUBLISHED' }, status: 403 };
  const locked = subscriptionGuard(viewer);
  if (locked) return locked;

  return target.kind === 'team' ? joinTeam(viewer, target.id) : teamUpWith(viewer, target.id);
}

export async function leaveTeamService(userId: string): Promise<ServiceResult<{ left: boolean }>> {
  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!viewer.teamId) return { data: { error: 'NO_TEAM' }, status: 404 };
  await leaveCurrentTeam(viewer, viewer.teamId.toString());
  return { data: { left: true }, status: 200 };
}

type TeamContext = { viewer: UserDocument; team: TeamDocument; teamId: string; memberIds: string[] };

export type TeamContextResult = { ok: true; context: TeamContext } | { ok: false; error: ServiceResult<never> };

// Loads the viewer and their team; shared by board, plan and proposal services.
export async function loadTeamContext(userId: string): Promise<TeamContextResult> {
  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { ok: false, error: { data: { error: 'NOT_FOUND' }, status: 404 } };
  if (!viewer.teamId) return { ok: false, error: { data: { error: 'NO_TEAM' }, status: 404 } };

  const team = await teamRepository.findById(viewer.teamId.toString());
  if (!team) return { ok: false, error: { data: { error: 'NO_TEAM' }, status: 404 } };

  const memberIds = team.members.map((m) => m.toString());
  return { ok: true, context: { viewer, team, teamId: team._id.toString(), memberIds } };
}

export async function toggleJoinService(userId: string, checkInId: string): Promise<ServiceResult<{ joined: boolean }>> {
  if (!ObjectIdSchema.safeParse(checkInId).success) return { data: { error: 'INVALID_ID' }, status: 400 };

  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!viewer.teamId) return { data: { error: 'NOT_TEAMMATE' }, status: 403 };

  const checkIn = await checkInRepository.findById(checkInId);
  if (!checkIn) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const ownerId = checkIn.userId.toString();
  if (ownerId === userId) return { data: { error: 'OWN_CHECKIN' }, status: 400 };

  const owner = await profileRepository.findById(ownerId);
  if (!owner?.teamId || owner.teamId.toString() !== viewer.teamId.toString()) {
    return { data: { error: 'NOT_TEAMMATE' }, status: 403 };
  }

  if (checkIn.joiners.some((j) => j.toString() === userId)) {
    await checkInRepository.removeJoiner(checkInId, userId);
    return { data: { joined: false }, status: 200 };
  }
  await checkInRepository.addJoiner(checkInId, userId);
  return { data: { joined: true }, status: 200 };
}
