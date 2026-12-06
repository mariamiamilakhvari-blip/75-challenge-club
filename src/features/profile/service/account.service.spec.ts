import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { findById: vi.fn(), deleteById: vi.fn() } }));
vi.mock('@/features/checkin/repository/checkin.repository', () => ({ checkInRepository: { deleteByUser: vi.fn(), removeJoinerEverywhere: vi.fn() } }));
vi.mock('@/features/team/repository/plan.repository', () => ({ planRepository: { deleteByUser: vi.fn(), removeUserTraces: vi.fn() } }));
vi.mock('@/features/team/repository/day-proposal.repository', () => ({
  dayProposalRepository: { deleteByProposer: vi.fn(), removeVotes: vi.fn() },
}));
vi.mock('@/features/team/repository/team.repository', () => ({ teamRepository: { removeEventsByUser: vi.fn() } }));
vi.mock('@/features/bonus/repository/bonus.repository', () => ({ bonusRepository: { deleteByUser: vi.fn() } }));
vi.mock('@/features/journey/service/journey.service', () => ({ deleteAllJourneyPhotos: vi.fn() }));
vi.mock('@/features/team/service/team.service', () => ({ leaveTeamService: vi.fn() }));

import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { deleteAllJourneyPhotos } from '@/features/journey/service/journey.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { deleteAccountService } from '@/features/profile/service/account.service';
import { dayProposalRepository } from '@/features/team/repository/day-proposal.repository';
import { planRepository } from '@/features/team/repository/plan.repository';
import { teamRepository } from '@/features/team/repository/team.repository';
import { leaveTeamService } from '@/features/team/service/team.service';

const USER = 'a'.repeat(24);
const user = (overrides: Record<string, unknown> = {}) => ({ _id: USER, teamId: 'team', subscriptionStatus: 'none', ...overrides }) as never;

describe('deleteAccountService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(deleteAllJourneyPhotos).mockResolvedValue(true);
  });

  it('deletes journey images, leaves the team and removes all owned data', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user());
    expect(await deleteAccountService(USER)).toEqual({ data: { deleted: true }, status: 200 });
    expect(deleteAllJourneyPhotos).toHaveBeenCalledWith(USER);
    expect(leaveTeamService).toHaveBeenCalledWith(USER);
    expect(checkInRepository.deleteByUser).toHaveBeenCalledWith(USER);
    expect(planRepository.deleteByUser).toHaveBeenCalledWith(USER);
    expect(bonusRepository.deleteByUser).toHaveBeenCalledWith(USER);
    expect(profileRepository.deleteById).toHaveBeenCalledWith(USER);
  });

  it('also removes the user from other people\'s check-ins, plans, proposals and team notices', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user());
    await deleteAccountService(USER);
    expect(checkInRepository.removeJoinerEverywhere).toHaveBeenCalledWith(USER);
    expect(planRepository.removeUserTraces).toHaveBeenCalledWith(USER);
    expect(dayProposalRepository.deleteByProposer).toHaveBeenCalledWith(USER);
    expect(dayProposalRepository.removeVotes).toHaveBeenCalledWith(USER);
    expect(teamRepository.removeEventsByUser).toHaveBeenCalledWith(USER);
  });

  it('asks to cancel a paying subscription first', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user({ subscriptionStatus: 'active' }));
    expect((await deleteAccountService(USER)).status).toBe(409);
    expect(profileRepository.deleteById).not.toHaveBeenCalled();
  });

  it('keeps the account when its photos cannot be removed', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user({ teamId: null }));
    vi.mocked(deleteAllJourneyPhotos).mockResolvedValueOnce(false);
    expect((await deleteAccountService(USER)).status).toBe(503);
    expect(profileRepository.deleteById).not.toHaveBeenCalled();
    expect(leaveTeamService).not.toHaveBeenCalled();
  });

  it('404 for an unknown user', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(null);
    expect((await deleteAccountService(USER)).status).toBe(404);
  });
});
