import { GOOD_MATCH, GREAT_MATCH } from '@/shared/const/discover.const';
import { getPreset, isRequired, keepPresets } from '@/shared/utils/challenge-rules';

export type MatchChallenge = { key: string; days: number[] };

// a challenge both sides have; days = weekdays they share (scheduled challenges only, else empty)
export type SharedChallenge = { key: string; days: number[] };

export type MatchLabel = 'great' | 'good' | null;

export type Match = {
  // 0–1
  score: number;
  shared: SharedChallenge[];
};

const isScheduled = (key: string) => getPreset(key)?.kind === 'scheduled';

function byKey(challenges: MatchChallenge[]): Map<string, number[]> {
  return new Map(keepPresets(challenges).map((c) => [c.key, [...c.days]]));
}

function intersect(a: number[], b: number[]): number[] {
  return a.filter((d) => b.includes(d)).sort((x, y) => x - y);
}

function jaccard(a: number[], b: number[]): number {
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersect(a, b).length / union;
}

/**
 * How similar two people's challenge sets are, ignoring the 5 required challenges
 * everyone has. Each optional challenge either of them picked counts once (1 when
 * both have it); each scheduled challenge both have (workout, social activity, sleep,
 * learning) also counts once, by how much their weekdays overlap.
 */
export function matchScore(mine: MatchChallenge[], theirs: MatchChallenge[]): number {
  const a = byKey(mine);
  const b = byKey(theirs);
  let units = 0;
  let points = 0;

  const optional = new Set([...a.keys(), ...b.keys()].filter((key) => !isRequired(key)));
  for (const key of optional) {
    units += 1;
    if (a.has(key) && b.has(key)) points += 1;
  }
  for (const [key, days] of a) {
    const theirDays = b.get(key);
    if (!theirDays || !isScheduled(key)) continue;
    units += 1;
    points += jaccard(days, theirDays);
  }
  return units === 0 ? 0 : points / units;
}

/**
 * What the viewer shares with everyone in `others`: optional challenges all of them
 * have, plus scheduled challenges with at least one weekday in common. Required
 * daily/monthly ones are left out (everyone has them).
 */
export function sharedChallenges(mine: MatchChallenge[], others: MatchChallenge[][]): SharedChallenge[] {
  const lists = others.map(byKey);
  if (lists.length === 0) return [];
  return keepPresets(mine).flatMap((c) => {
    if (!lists.every((list) => list.has(c.key))) return [];
    if (!isScheduled(c.key)) return isRequired(c.key) ? [] : [{ key: c.key, days: [] }];
    const days = lists.reduce((acc, list) => intersect(acc, list.get(c.key) ?? []), [...c.days]);
    return days.length > 0 ? [{ key: c.key, days }] : [];
  });
}

/** Viewer vs one person, or vs a team (average over its members). */
export function matchWith(mine: MatchChallenge[], others: MatchChallenge[][]): Match {
  const score = others.length === 0 ? 0 : others.reduce((sum, o) => sum + matchScore(mine, o), 0) / others.length;
  return { score, shared: sharedChallenges(mine, others) };
}

export function matchLabel(score: number): MatchLabel {
  if (score >= GREAT_MATCH) return 'great';
  if (score >= GOOD_MATCH) return 'good';
  return null;
}

export function matchPercent(score: number): number {
  return Math.round(Math.max(0, Math.min(1, score)) * 100);
}
