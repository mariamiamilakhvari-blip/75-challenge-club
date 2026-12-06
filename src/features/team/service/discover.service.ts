import { UserDocument } from '@/features/auth/schema/user.schema';
import { publicJourneysFor } from '@/features/journey/service/journey.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { UserChallenge } from '@/features/profile/types/profile.types';
import { teamRepository } from '@/features/team/repository/team.repository';
import { DiscoverCard, DiscoverMember, PersonCard, TeamCard } from '@/features/team/types/team.types';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';
import { GOOD_MATCH, MIN_DISCOVER_RESULTS } from '@/shared/const/discover.const';
import { ServiceResult } from '@/shared/types/common';
import { subscriptionGuard } from '@/shared/utils/access';
import { keepPresets } from '@/shared/utils/challenge-rules';
import { todayInTimezone } from '@/shared/utils/date';
import { matchLabel, matchPercent, matchWith } from '@/shared/utils/match';
import { displayDay } from '@/shared/utils/streak';

export function toUserChallenges(user: UserDocument): UserChallenge[] {
  return keepPresets(user.challenges).map((c) => ({
    key: c.key,
    title: c.title,
    days: [...c.days],
  }));
}

// the user's own Day — never depends on which team they are in
export function currentDay(user: UserDocument): number {
  return displayDay(user.streakStart ?? '', todayInTimezone(user.timezone));
}

function toMember(user: UserDocument): DiscoverMember {
  return { id: user._id.toString(), name: user.name, day: currentDay(user) };
}

type Ranked = { card: DiscoverCard; score: number; createdAt: number };

/**
 * Best matches first. Shows everything at GOOD_MATCH or above; when that is fewer
 * than MIN_DISCOVER_RESULTS, tops up with the best of the rest.
 */
export function selectMatches<T extends { score: number; createdAt: number }>(entries: T[]): T[] {
  const sorted = [...entries].sort((a, b) => b.score - a.score || b.createdAt - a.createdAt);
  const good = sorted.filter((entry) => entry.score >= GOOD_MATCH);
  return good.length >= MIN_DISCOVER_RESULTS ? good : sorted.slice(0, MIN_DISCOVER_RESULTS);
}

function createdAtMs(doc: { createdAt?: Date | string | null }): number {
  return doc.createdAt ? new Date(doc.createdAt).getTime() : 0;
}

export async function getDiscoverDeckService(userId: string): Promise<ServiceResult<DiscoverCard[]>> {
  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!viewer.published) return { data: { error: 'NOT_PUBLISHED' }, status: 403 };
  const locked = subscriptionGuard(viewer);
  if (locked) return locked;

  const viewerTeamId = viewer.teamId ? viewer.teamId.toString() : null;
  const skippedIds = viewer.skipped.map((s) => s.toString());
  const [people, teams] = await Promise.all([
    profileRepository.findPublishedExcept([userId, ...skippedIds]),
    teamRepository.findWithSpaceExcept([...(viewerTeamId ? [viewerTeamId] : []), ...skippedIds], MAX_TEAM_SIZE),
  ]);

  const memberIds = [...new Set(teams.flatMap((team) => team.members.map((m) => m.toString())))];
  const memberDocs = memberIds.length > 0 ? await profileRepository.findByIds(memberIds) : [];
  const byId = new Map(memberDocs.map((m) => [m._id.toString(), m]));
  const mine = viewer.challenges;

  // people in a team are found through their team card
  const personEntries: Ranked[] = people
    .filter((person) => !person.teamId)
    .map((person) => {
      const { score, shared } = matchWith(mine, [person.challenges]);
      const card: PersonCard = {
        kind: 'person',
        id: person._id.toString(),
        name: person.name,
        age: person.age ?? null,
        city: person.city ?? '',
        interests: [...person.interests],
        day: currentDay(person),
        match: matchPercent(score),
        label: matchLabel(score),
        shared,
        journey: [],
      };
      return { card, score, createdAt: createdAtMs(person) };
    });

  const teamEntries: Ranked[] = teams.flatMap((team) => {
    const members = team.members.flatMap((m) => byId.get(m.toString()) ?? []);
    if (members.length === 0 || members.some((m) => m._id.toString() === userId)) return [];
    const { score, shared } = matchWith(mine, members.map((m) => m.challenges));
    const card: TeamCard = {
      kind: 'team',
      id: team._id.toString(),
      members: members.map(toMember),
      match: matchPercent(score),
      label: matchLabel(score),
      shared,
    };
    return [{ card, score, createdAt: createdAtMs(team) }];
  });

  const picked = selectMatches([...personEntries, ...teamEntries]).map((entry) => entry.card);
  const journeys = await publicJourneysFor(picked.flatMap((card) => (card.kind === 'person' ? [card.id] : [])));
  const cards = picked.map((card) => (card.kind === 'person' ? { ...card, journey: journeys.get(card.id) ?? [] } : card));
  return { data: cards, status: 200 };
}

// a skipped person or team (ids share one list) stays out of the deck until skips are reset
export async function skipService(userId: string, targetId: string): Promise<ServiceResult<{ skipped: boolean }>> {
  if (userId === targetId) return { data: { error: 'INVALID_TARGET' }, status: 400 };
  const viewer = await profileRepository.findById(userId);
  if (!viewer) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const locked = subscriptionGuard(viewer);
  if (locked) return locked;
  await profileRepository.addSkipped(userId, targetId);
  return { data: { skipped: true }, status: 200 };
}

export async function resetSkipsService(userId: string): Promise<ServiceResult<{ reset: boolean }>> {
  await profileRepository.clearSkipped(userId);
  return { data: { reset: true }, status: 200 };
}
