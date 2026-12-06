import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { deleteAllJourneyPhotos } from '@/features/journey/service/journey.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { dayProposalRepository } from '@/features/team/repository/day-proposal.repository';
import { planRepository } from '@/features/team/repository/plan.repository';
import { teamRepository } from '@/features/team/repository/team.repository';
import { leaveTeamService } from '@/features/team/service/team.service';
import { ServiceResult } from '@/shared/types/common';

// statuses that will still charge the card: cancel in the Dodo portal first
const BILLING_STATUSES = new Set(['active', 'trialing']);

/** Permanently deletes the account and everything it owns, including journey images in Cloudinary. */
export async function deleteAccountService(userId: string): Promise<ServiceResult<{ deleted: boolean }>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (BILLING_STATUSES.has(user.subscriptionStatus)) return { data: { error: 'ACTIVE_SUBSCRIPTION' }, status: 409 };

  // images first: if they can't be removed, keep the account so nothing is orphaned
  const photosRemoved = await deleteAllJourneyPhotos(userId);
  if (!photosRemoved) return { data: { error: 'PHOTOS_NOT_CONFIGURED' }, status: 503 };

  if (user.teamId) await leaveTeamService(userId);
  await Promise.all([
    checkInRepository.deleteByUser(userId),
    checkInRepository.removeJoinerEverywhere(userId),
    planRepository.deleteByUser(userId),
    planRepository.removeUserTraces(userId),
    bonusRepository.deleteByUser(userId),
    dayProposalRepository.deleteByProposer(userId),
    dayProposalRepository.removeVotes(userId),
    // after leaving: also drops the "left the team" notice, so the name is gone everywhere
    teamRepository.removeEventsByUser(userId),
  ]);
  await profileRepository.deleteById(userId);
  return { data: { deleted: true }, status: 200 };
}
