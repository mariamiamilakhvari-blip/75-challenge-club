import { UserDocument } from '@/features/auth/schema/user.schema';
import { buildTeamBonuses } from '@/features/bonus/service/team-bonus.service';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { CheckInDocument } from '@/features/checkin/schema/checkin.schema';
import { publicJourneysFor } from '@/features/journey/service/journey.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { dayProposalRepository } from '@/features/team/repository/day-proposal.repository';
import { DayProposalDocument } from '@/features/team/schema/day-proposal.schema';
import { TeamDocument } from '@/features/team/schema/team.schema';
import { toUserChallenges } from '@/features/team/service/discover.service';
import { buildComments, buildPlans } from '@/features/team/service/team-feed.service';
import { loadTeamContext } from '@/features/team/service/team.service';
import {
  CellStatus,
  DayProposalView,
  TeamBoard,
  TeamGridRow,
  TeamMember,
  TeamNews,
} from '@/features/team/types/team.types';
import { ALL_DAYS } from '@/shared/const/challenge.const';
import { MAX_TEAM_NEWS, TEAM_EVENT_DAYS } from '@/shared/const/discover.const';
import { Locale } from '@/shared/const/locale.const';
import { ServiceResult } from '@/shared/types/common';
import { challengeKind, getPreset, keepPresets } from '@/shared/utils/challenge-rules';
import { addDays, todayInTimezone, weekdayIndex } from '@/shared/utils/date';
import { allowsNotes } from '@/shared/utils/plan-rules';
import { buildDoneByDate, firstOfMonth, scheduledKeysFor } from '@/shared/utils/streak';

type DoneByMember = Map<string, Map<string, Set<string>>>;

export function weekDatesFor(today: string): string[] {
  const monday = addDays(today, -weekdayIndex(today));
  return ALL_DAYS.map((d) => addDays(monday, d));
}

export function cellStatus(done: boolean, date: string, today: string): CellStatus {
  if (done) return 'done';
  if (date === today) return 'pending';
  return date < today ? 'missed' : 'upcoming';
}

export function buildDoneByMember(memberIds: string[], checkIns: CheckInDocument[]): DoneByMember {
  return new Map(memberIds.map((id) => [id, buildDoneByDate(checkIns.filter((c) => c.userId.toString() === id))]));
}

export function toProposalView(proposal: DayProposalDocument, viewerId: string, members: UserDocument[]): DayProposalView {
  const acceptedIds = proposal.accepted.map((id) => id.toString());
  const declinedIds = proposal.declined.map((id) => id.toString());
  const proposerId = proposal.proposerId.toString();
  const myResponse = acceptedIds.includes(viewerId) ? 'accepted' : declinedIds.includes(viewerId) ? 'declined' : null;
  return {
    id: proposal._id.toString(),
    days: [...proposal.days].sort((a, b) => a - b),
    proposerId,
    proposerName: members.find((m) => m._id.toString() === proposerId)?.name ?? 'A teammate',
    acceptedIds,
    declinedIds,
    myResponse,
    isMine: proposerId === viewerId,
  };
}

type GridInput = {
  viewer: UserDocument;
  members: UserDocument[];
  weekDates: string[];
  today: string;
  doneByMember: DoneByMember;
  comments: Map<string, string>;
  proposals: DayProposalDocument[];
};

export const commentKey = (userId: string, date: string, key: string) => `${userId}|${date}|${key}`;

export function buildGrid({ viewer, members, weekDates, today, doneByMember, comments, proposals }: GridInput): TeamGridRow[] {
  const viewerId = viewer._id.toString();
  return keepPresets(viewer.challenges)
    .filter((c) => members.every((m) => m.challenges.some((mc) => mc.key === c.key)))
    .map((c) => {
      const preset = getPreset(c.key);
      const proposal = proposals.find((p) => p.challengeKey === c.key);
      return {
        key: c.key,
        title: c.title,
        kind: challengeKind(c.key),
        requiredDays: preset?.kind === 'scheduled' ? (preset.requiredDays ?? null) : null,
        proposal: proposal ? toProposalView(proposal, viewerId, members) : null,
        cells: weekDates.map((date, d) => ({
          date,
          members: members
            .filter((m) => m.challenges.some((mc) => mc.key === c.key && mc.days.includes(d)))
            .map((m) => {
              const id = m._id.toString();
              const done = doneByMember.get(id)?.get(date)?.has(c.key) ?? false;
              return { userId: id, status: cellStatus(done, date, today), comment: comments.get(commentKey(id, date, c.key)) ?? '' };
            }),
        })),
      };
    });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Recent joins and leaves by others (not the viewer's own), newest first. */
export function buildNews(team: TeamDocument, viewerId: string, now: Date): TeamNews[] {
  const since = now.getTime() - TEAM_EVENT_DAYS * DAY_MS;
  return [...(team.events ?? [])]
    .filter((e) => e.userId.toString() !== viewerId && new Date(e.at).getTime() >= since)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, MAX_TEAM_NEWS)
    .map((e) => ({ id: e._id.toString(), kind: e.kind, name: e.name, at: new Date(e.at).toISOString() }));
}

function memberProgress(member: UserDocument, doneByMember: DoneByMember): Pick<TeamMember, 'todayDone' | 'todayTotal'> {
  const date = todayInTimezone(member.timezone);
  const scheduled = scheduledKeysFor(member.challenges, date);
  const done = doneByMember.get(member._id.toString())?.get(date) ?? new Set<string>();
  return { todayDone: scheduled.filter((key) => done.has(key)).length, todayTotal: scheduled.length };
}

export async function getTeamBoardService(userId: string, locale: Locale, now: Date = new Date()): Promise<ServiceResult<TeamBoard>> {
  const loaded = await loadTeamContext(userId);
  if (!loaded.ok) return loaded.error;
  const { viewer, team, teamId, memberIds } = loaded.context;

  const docs = await profileRepository.findByIds(memberIds);
  const synced = await Promise.all(docs.map((doc) => syncStreak(doc)));
  const members = synced.map((s) => s.user);
  const today = todayInTimezone(viewer.timezone, now);
  const weekDates = weekDatesFor(today);
  // members can be a day ahead of the viewer; month start keeps monthly allowances right
  const to = [weekDates[6], ...members.map((m) => todayInTimezone(m.timezone, now))].sort().at(-1) ?? today;

  const memberDays = members.map((m) => ({ user: m, today: todayInTimezone(m.timezone, now) }));
  const viewerDay = memberDays.find((m) => m.user._id.toString() === userId) ?? { user: viewer, today };
  const [checkIns, proposals, comments, plans, bonusData, journeys] = await Promise.all([
    checkInRepository.findByUsersBetween(memberIds, firstOfMonth(weekDates[0]), to),
    dayProposalRepository.findByTeam(teamId),
    buildComments(userId, members, addDays(today, -2)),
    buildPlans(userId, teamId, members, now, locale),
    buildTeamBonuses(viewerDay, memberDays, locale),
    publicJourneysFor(memberIds),
  ]);
  const doneByMember = buildDoneByMember(memberIds, checkIns);
  // exceptions and notes on one-tap challenges (kept in the DB) are never shown
  const shownNotes = checkIns.filter((c) => !c.exception && c.comment && allowsNotes(c.challengeKey));
  const commentMap = new Map(shownNotes.map((c) => [commentKey(c.userId.toString(), c.date, c.challengeKey), c.comment ?? '']));

  const board: TeamBoard = {
    teamId,
    members: synced.map((s) => ({
      id: s.user._id.toString(),
      name: s.user.name,
      day: s.day,
      isMe: s.user._id.toString() === userId,
      ...memberProgress(s.user, doneByMember),
      journey: journeys.get(s.user._id.toString()) ?? [],
    })),
    memberChallenges: members.map((m) => ({ userId: m._id.toString(), name: m.name, challenges: toUserChallenges(m) })),
    grid: buildGrid({ viewer, members, weekDates, today, doneByMember, comments: commentMap, proposals }),
    today,
    todayIndex: weekdayIndex(today),
    weekDates,
    comments,
    news: buildNews(team, userId, now),
    plans: plans,
    bonuses: bonusData.bonuses,
    teamBadges: bonusData.teamBadges,
  };
  return { data: board, status: 200 };
}
