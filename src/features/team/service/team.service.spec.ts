import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({
  profileRepository: {
    findById: vi.fn(),
    findByIds: vi.fn(),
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

vi.mock('@/features/checkin/repository/checkin.repository', () => ({
  checkInRepository: {
    findById: vi.fn(),
    findCommentedByUsersSince: vi.fn(),
    addJoiner: vi.fn(),
    removeJoiner: vi.fn(),
  },
}));

import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { teamRepository } from '@/features/team/repository/team.repository';

import { joinService, leaveTeamService, loadTeamContext, toggleJoinService } from './team.service';

const mockProfile = vi.mocked(profileRepository);
const mockTeam = vi.mocked(teamRepository);
const mockCheckIn = vi.mocked(checkInRepository);

const oid = (id: string) => ({ toString: () => id });
const CHECKIN_ID = 'a'.repeat(24);

function fakeUser(id: string, teamId: string | null, challenges: { key: string; days: number[] }[] = [], published = true) {
  return {
    _id: oid(id),
    name: id,
    timezone: 'UTC',
    published,
    teamId: teamId ? oid(teamId) : null,
    challenges: challenges.map((c) => ({ ...c, title: `T-${c.key}` })),
  } as never;
}

const team = (id: string, members: string[]) => ({ _id: oid(id), members: members.map(oid) }) as never;

const person = (id: string) => ({ kind: 'person' as const, id });
const teamTarget = (id: string) => ({ kind: 'team' as const, id });

describe('joinService — team card', () => {
  beforeEach(() => vi.clearAllMocks());

  it('joins the team at once and tells the others', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['a', 'b', 'c']));
    const result = await joinService('me', teamTarget('T'));
    expect(result).toEqual({ data: { teamId: 'T' }, status: 200 });
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'me');
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['me'], 'T');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('T', expect.objectContaining({ kind: 'joined', userId: 'me', name: 'me' }));
  });

  it('refuses a full team (6/6)', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['a', 'b', 'c', 'd', 'e', 'f']));
    expect(await joinService('me', teamTarget('T'))).toEqual({ data: { error: 'TEAM_FULL' }, status: 409 });
    expect(mockTeam.addMember).not.toHaveBeenCalled();
  });

  it('switches teams: leaves the old one (others get "left") and keeps the old team for the rest', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['x'])).mockResolvedValueOnce(team('OLD', ['me', 'buddy']));
    const result = await joinService('me', teamTarget('T'));
    expect(mockTeam.removeMember).toHaveBeenCalledWith('OLD', 'me');
    expect(mockTeam.deleteById).not.toHaveBeenCalled();
    expect(mockTeam.addEvent).toHaveBeenCalledWith('OLD', expect.objectContaining({ kind: 'left', userId: 'me' }));
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'me');
    expect(result.data).toEqual({ teamId: 'T' });
  });

  it('never touches the user\'s own progress', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'OLD'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['x'])).mockResolvedValueOnce(team('OLD', ['me', 'buddy']));
    await joinService('me', teamTarget('T'));
    // the only profile write is the team link; Day/streak/check-ins have no write path here
    // (the mocked repository offers no updateById, so any such write would throw)
    for (const call of mockProfile.setTeamForUsers.mock.calls) expect(call[0]).toEqual(['me']);
  });

  it('returns 404 for a team that no longer exists', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    mockTeam.findById.mockResolvedValueOnce(null);
    expect((await joinService('me', teamTarget('T'))).status).toBe(404);
  });
});

describe('joinService — person card', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a new team when neither has one', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null)).mockResolvedValueOnce(fakeUser('t', null));
    mockTeam.create.mockResolvedValueOnce('NEW');
    const result = await joinService('me', person('t'));
    expect(mockTeam.create).toHaveBeenCalledWith(['t', 'me']);
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['t', 'me'], 'NEW');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('NEW', expect.objectContaining({ kind: 'joined', userId: 'me' }));
    expect(result).toEqual({ data: { teamId: 'NEW' }, status: 200 });
  });

  it('joins their team when only they have one', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null)).mockResolvedValueOnce(fakeUser('t', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['t', 'x']));
    const result = await joinService('me', person('t'));
    expect(mockTeam.addMember).toHaveBeenCalledWith('T', 'me');
    expect(result.data).toEqual({ teamId: 'T' });
  });

  it('brings them into my team when only I have one', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'MINE')).mockResolvedValueOnce(fakeUser('t', null));
    mockTeam.findById.mockResolvedValueOnce(team('MINE', ['me', 'y']));
    const result = await joinService('me', person('t'));
    expect(mockTeam.addMember).toHaveBeenCalledWith('MINE', 't');
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['t'], 'MINE');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('MINE', expect.objectContaining({ kind: 'joined', userId: 't', name: 't' }));
    expect(result.data).toEqual({ teamId: 'MINE' });
  });

  it('refuses when both are in different teams', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'A')).mockResolvedValueOnce(fakeUser('t', 'B'));
    expect(await joinService('me', person('t'))).toEqual({ data: { error: 'BOTH_IN_TEAMS' }, status: 409 });
    expect(mockTeam.addMember).not.toHaveBeenCalled();
  });

  it('refuses when the team with space is actually full', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null)).mockResolvedValueOnce(fakeUser('t', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['a', 'b', 'c', 'd', 'e', 'f']));
    expect(await joinService('me', person('t'))).toEqual({ data: { error: 'TEAM_FULL' }, status: 409 });
  });

  it('returns 404 when the person is unpublished', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null)).mockResolvedValueOnce(fakeUser('t', null, [], false));
    expect((await joinService('me', person('t'))).status).toBe(404);
  });

  it('rejects teaming up with yourself', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    expect((await joinService('me', person('me'))).status).toBe(400);
  });
});

describe('leaveTeamService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 NO_TEAM when user has no team', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    expect(await leaveTeamService('me')).toEqual({ data: { error: 'NO_TEAM' }, status: 404 });
  });

  it('removes the member and tells the rest of the team', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['me', 'a', 'b']));
    const result = await leaveTeamService('me');
    expect(mockTeam.removeMember).toHaveBeenCalledWith('T', 'me');
    expect(mockTeam.addEvent).toHaveBeenCalledWith('T', expect.objectContaining({ kind: 'left', userId: 'me', name: 'me' }));
    expect(mockTeam.deleteById).not.toHaveBeenCalled();
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['me'], null);
    expect(result.status).toBe(200);
  });

  it('keeps a team of one so the last member still sees who left', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['me', 'a']));
    await leaveTeamService('me');
    expect(mockTeam.deleteById).not.toHaveBeenCalled();
    expect(mockProfile.setTeamForUsers).toHaveBeenCalledWith(['me'], null);
  });

  it('deletes the team when nobody is left', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['me']));
    await leaveTeamService('me');
    expect(mockTeam.deleteById).toHaveBeenCalledWith('T');
    expect(mockTeam.addEvent).not.toHaveBeenCalled();
  });
});

describe('toggleJoinService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects malformed ids', async () => {
    expect((await toggleJoinService('me', 'short')).status).toBe(400);
  });

  it('rejects own check-in', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockCheckIn.findById.mockResolvedValueOnce({ userId: oid('me'), joiners: [] } as never);
    expect((await toggleJoinService('me', CHECKIN_ID)).data).toEqual({ error: 'OWN_CHECKIN' });
  });

  it('rejects non-teammates', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T')).mockResolvedValueOnce(fakeUser('o', 'OTHER'));
    mockCheckIn.findById.mockResolvedValueOnce({ userId: oid('o'), joiners: [] } as never);
    expect((await toggleJoinService('me', CHECKIN_ID)).status).toBe(403);
  });

  it('adds then removes the viewer', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T')).mockResolvedValueOnce(fakeUser('o', 'T'));
    mockCheckIn.findById.mockResolvedValueOnce({ userId: oid('o'), joiners: [] } as never);
    expect((await toggleJoinService('me', CHECKIN_ID)).data).toEqual({ joined: true });
    expect(mockCheckIn.addJoiner).toHaveBeenCalledWith(CHECKIN_ID, 'me');

    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T')).mockResolvedValueOnce(fakeUser('o', 'T'));
    mockCheckIn.findById.mockResolvedValueOnce({ userId: oid('o'), joiners: [oid('me')] } as never);
    expect((await toggleJoinService('me', CHECKIN_ID)).data).toEqual({ joined: false });
    expect(mockCheckIn.removeJoiner).toHaveBeenCalledWith(CHECKIN_ID, 'me');
  });
});

describe('loadTeamContext', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns NO_TEAM when the viewer has no team', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', null));
    const result = await loadTeamContext('me');
    expect(result).toEqual({ ok: false, error: { data: { error: 'NO_TEAM' }, status: 404 } });
  });

  it('returns the viewer, team id and member ids', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser('me', 'T'));
    mockTeam.findById.mockResolvedValueOnce(team('T', ['me', 'mate']));
    const result = await loadTeamContext('me');
    expect(result.ok && result.context.teamId).toBe('T');
    expect(result.ok && result.context.memberIds).toEqual(['me', 'mate']);
  });
});
