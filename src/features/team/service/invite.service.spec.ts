import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({
  profileRepository: {
    findById: vi.fn(),
    findByIds: vi.fn(),
    findByInviteCode: vi.fn(),
    setInviteCodeIfMissing: vi.fn(),
    setTeamForUsers: vi.fn(),
  },
}));

vi.mock('@/features/team/repository/team.repository', () => ({
  teamRepository: {
    findById: vi.fn(),
    create: vi.fn(),
    addMember: vi.fn(),
    removeMember: vi.fn(),
    addEvent: vi.fn(),
    deleteById: vi.fn(),
  },
}));

vi.mock('@/features/profile/service/profile.service', () => ({ publishService: vi.fn() }));

import { profileRepository } from '@/features/profile/repository/profile.repository';
import { publishService } from '@/features/profile/service/profile.service';
import { teamRepository } from '@/features/team/repository/team.repository';

import {
  acceptInviteService,
  confirmInviteService,
  getInvitePreviewService,
  getMyInviteService,
  publishWithInviteService,
  resumeInviteService,
  startInviteService,
} from './invite.service';

const mockProfile = vi.mocked(profileRepository);
const mockTeam = vi.mocked(teamRepository);

const oid = (id: string) => ({ toString: () => id });
const CODE = 'k7m2xq9p';

function fakeUser(id: string, teamId: string | null, extra: Record<string, unknown> = {}) {
  return { _id: oid(id), name: `N-${id}`, teamId: teamId ? oid(teamId) : null, published: true, ...extra } as never;
}

const team = (id: string, members: string[]) => ({ _id: oid(id), members: members.map(oid) }) as never;

describe('getMyInviteService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the existing code as a live-site link', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null, { inviteCode: CODE }));
    expect((await getMyInviteService('me')).data).toEqual({ code: CODE, url: `https://75-challenge-club.vercel.app/invite/${CODE}` });
    expect(mockProfile.setInviteCodeIfMissing).not.toHaveBeenCalled();
  });

  it('creates a code the first time and keeps whatever was saved', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null)).mockResolvedValueOnce(fakeUser('me', null, { inviteCode: 'saved123' }));
    const result = await getMyInviteService('me');
    expect(mockProfile.setInviteCodeIfMissing).toHaveBeenCalledWith('me', expect.stringMatching(/^[a-z0-9]{8}$/));
    expect(result.data).toMatchObject({ code: 'saved123' });
  });
});

describe('getInvitePreviewService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the inviter and their team members', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a', 'b']));
    mockProfile.findByIds.mockResolvedValueOnce([fakeUser('inv', 'T'), fakeUser('a', 'T'), fakeUser('b', 'T')]);
    expect((await getInvitePreviewService(CODE)).data).toEqual({
      code: CODE,
      inviterName: 'N-inv',
      members: [{ id: 'inv', name: 'N-inv' }, { id: 'a', name: 'N-a' }, { id: 'b', name: 'N-b' }],
      hasTeam: true,
      full: false,
    });
  });

  it('flags a full team and an inviter without a team', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a', 'b', 'c', 'd', 'e']));
    mockProfile.findByIds.mockResolvedValueOnce([]);
    expect((await getInvitePreviewService(CODE)).data).toMatchObject({ full: true });

    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', null));
    expect((await getInvitePreviewService(CODE)).data).toMatchObject({ hasTeam: false, full: false, members: [{ id: 'inv', name: 'N-inv' }] });
  });

  it('returns 404 for an unknown code', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(null);
    expect(await getInvitePreviewService(CODE)).toEqual({ data: { error: 'INVALID_INVITE' }, status: 404 });
  });
});

describe('acceptInviteService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("joins the inviter's team and tells the team", async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a']));
    expect((await acceptInviteService('friend', CODE)).data).toEqual({ outcome: 'joined', teamId: 'T', inviterName: 'N-inv' });
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'friend');
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['friend'], 'T');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('T', expect.objectContaining({ kind: 'joined', userId: 'friend' }));
  });

  it('reports a full team (6/6) without joining', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a', 'b', 'c', 'd', 'e']));
    expect((await acceptInviteService('friend', CODE)).data).toEqual({ outcome: 'full', teamId: null, inviterName: 'N-inv' });
    expect(mockTeam.addMember).not.toHaveBeenCalled();
  });

  it('creates a new team of both when the inviter has none', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', null));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.create.mockResolvedValueOnce('NEW');
    expect((await acceptInviteService('friend', CODE)).data).toEqual({ outcome: 'joined', teamId: 'NEW', inviterName: 'N-inv' });
    expect(mockTeam.create).toHaveBeenCalledWith(['inv', 'friend']);
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['inv', 'friend'], 'NEW');
  });

  it('asks before moving a friend who is already in another team', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await acceptInviteService('friend', CODE)).data).toEqual({ outcome: 'confirm', teamId: null, inviterName: 'N-inv' });
    expect(mockTeam.removeMember).not.toHaveBeenCalled();
    expect(mockTeam.addMember).not.toHaveBeenCalled();
  });

  it('also asks when the inviter has no team but the friend has one', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', null));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    expect((await acceptInviteService('friend', CODE)).data).toMatchObject({ outcome: 'confirm' });
    expect(mockTeam.create).not.toHaveBeenCalled();
  });

  it('says "full" rather than asking when the team has no space', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a', 'b', 'c', 'd', 'e']));
    expect((await acceptInviteService('friend', CODE)).data).toMatchObject({ outcome: 'full' });
  });

  it('switches teams once confirmed (progress stays with the user)', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv'])).mockResolvedValueOnce(team('OLD', ['friend', 'x']));
    await acceptInviteService('friend', CODE, true);
    expect(mockTeam.removeMember).toHaveBeenCalledWith('OLD', 'friend');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('OLD', expect.objectContaining({ kind: 'left', userId: 'friend' }));
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'friend');
    for (const call of mockProfile.setTeamForUsers.mock.calls) expect(call[0]).toEqual(['friend']);
  });

  it('does nothing for your own link', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    expect((await acceptInviteService('me', CODE)).data).toEqual({ outcome: 'own', teamId: null, inviterName: 'N-me' });
    expect(mockTeam.addMember).not.toHaveBeenCalled();
  });
});

describe('startInviteService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('not signed in → remember and sign up', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    expect((await startInviteService(null, CODE)).data).toEqual({ remember: true, next: '/sign-up', confirmName: null });
  });

  it('signed in, not set up → remember and finish onboarding', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null, { published: false }));
    expect((await startInviteService('friend', CODE)).data).toEqual({ remember: true, next: '/onboarding', confirmName: null });
  });

  it('set up → joins now and goes to the team', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T')).mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null)).mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await startInviteService('friend', CODE)).data).toEqual({ remember: false, next: '/team', confirmName: null });
  });

  it('set up and in another team → remember it and ask first', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T')).mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD')).mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await startInviteService('friend', CODE)).data).toEqual({ remember: true, next: null, confirmName: 'N-inv' });
  });

  it('rejects an unknown code', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(null);
    expect((await startInviteService(null, CODE)).status).toBe(404);
  });
});

describe('publishWithInviteService', () => {
  beforeEach(() => vi.clearAllMocks());

  const profile = { id: 'friend', teamId: null } as never;

  it('publishes without an invite and goes to Discover', async () => {
    vi.mocked(publishService).mockResolvedValueOnce({ data: profile, status: 200 });
    expect((await publishWithInviteService('friend', null)).data).toMatchObject({ invite: null, next: '/discover' });
  });

  it("puts the friend in the inviter's team after onboarding", async () => {
    vi.mocked(publishService).mockResolvedValueOnce({ data: profile, status: 200 });
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await publishWithInviteService('friend', CODE)).data).toMatchObject({ invite: 'joined', teamId: 'T', next: '/team' });
  });

  it('sends the friend to Discover with a note when the team is full', async () => {
    vi.mocked(publishService).mockResolvedValueOnce({ data: profile, status: 200 });
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv', 'a', 'b', 'c', 'd', 'e']));
    expect((await publishWithInviteService('friend', CODE)).data).toMatchObject({ invite: 'full', next: '/discover?invite=full' });
  });

  it('never blocks publishing on a stale code', async () => {
    vi.mocked(publishService).mockResolvedValueOnce({ data: profile, status: 200 });
    mockProfile.findByInviteCode.mockResolvedValueOnce(null);
    expect(await publishWithInviteService('friend', CODE)).toEqual({ data: { ...(profile as object), invite: null, next: '/discover' }, status: 200 });
  });

  it('passes publish errors through', async () => {
    vi.mocked(publishService).mockResolvedValueOnce({ data: { error: 'MISSING_REQUIRED' }, status: 400 });
    expect((await publishWithInviteService('friend', CODE)).status).toBe(400);
  });
});

describe('resumeInviteService (signed in with an existing account)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('joins the inviter\'s team directly and forgets the invite', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null)).mockResolvedValueOnce(fakeUser('friend', null));
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await resumeInviteService('friend', CODE)).data).toEqual({ clear: true, next: '/team', confirmName: null });
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'friend');
  });

  it('keeps the invite and asks when the friend is in another team', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD')).mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv']));
    expect((await resumeInviteService('friend', CODE)).data).toEqual({ clear: false, next: null, confirmName: 'N-inv' });
  });

  it('waits for onboarding when the account is not set up yet', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null, { published: false }));
    expect((await resumeInviteService('friend', CODE)).data).toEqual({ clear: false, next: null, confirmName: null });
    expect(mockProfile.findByInviteCode).not.toHaveBeenCalled();
  });

  it('forgets a stale code', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', null));
    mockProfile.findByInviteCode.mockResolvedValueOnce(null);
    expect((await resumeInviteService('friend', CODE)).data).toEqual({ clear: true, next: null, confirmName: null });
  });
});

describe('confirmInviteService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('"Stay in my team" changes nothing', async () => {
    expect((await confirmInviteService('friend', CODE, false)).data).toEqual({ next: null, confirmName: null });
    expect(mockProfile.findByInviteCode).not.toHaveBeenCalled();
  });

  it('"Leave and join" switches and goes to the team', async () => {
    mockProfile.findByInviteCode.mockResolvedValueOnce(fakeUser('inv', 'T'));
    mockProfile.findById.mockResolvedValueOnce(fakeUser('friend', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['inv'])).mockResolvedValueOnce(team('OLD', ['friend', 'x']));
    expect((await confirmInviteService('friend', CODE, true)).data).toEqual({ next: '/team', confirmName: null });
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'friend');
  });
});
