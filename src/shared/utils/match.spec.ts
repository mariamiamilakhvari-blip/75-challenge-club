import { describe, expect, it } from 'vitest';

import { matchLabel, matchPercent, matchScore, matchWith, sharedChallenges } from '@/shared/utils/match';

const ALL = [0, 1, 2, 3, 4, 5, 6];
const required = (workout: number[], social: number[]) => [
  { key: 'water', days: ALL },
  { key: 'read', days: ALL },
  { key: 'no-junk', days: ALL },
  { key: 'workout', days: workout },
  { key: 'social', days: social },
];

describe('matchScore', () => {
  it('is 1 for identical optional picks and days', () => {
    const me = [...required([0, 2, 4, 5], [5]), { key: 'sleep', days: [0, 1, 2, 3, 4] }];
    expect(matchScore(me, me)).toBe(1);
  });

  it('ignores the required daily challenges everyone has', () => {
    // only workout/social days count here: 4 shared of 4 → 1; social 0 of 2 → 0
    expect(matchScore(required([0, 2, 4, 5], [5]), required([0, 2, 4, 5], [6]))).toBe(0.5);
  });

  it('counts optional challenges either side picked and scheduled day overlap', () => {
    const me = [...required([0, 1, 2, 3], [5]), { key: 'meditate', days: ALL }, { key: 'skill', days: [0, 1, 2, 3] }];
    const them = [...required([0, 1, 2, 3], [5]), { key: 'skill', days: [0, 1, 4, 5] }];
    // units: meditate (0), skill (1), workout (1), social (1), skill days 2/6 → (0+1+1+1+1/3)/5
    expect(matchScore(me, them)).toBeCloseTo((3 + 1 / 3) / 5);
  });

  it('ignores keys that are not presets', () => {
    const me = [...required([0], [1]), { key: 'custom-x', days: [0] }];
    expect(matchScore(me, required([0], [1]))).toBe(1);
  });
});

describe('sharedChallenges', () => {
  it('lists optional challenges in common and scheduled ones with shared days, not required dailies', () => {
    const me = [...required([0, 2, 4, 5], [5]), { key: 'meditate', days: ALL }, { key: 'sleep', days: [0, 1, 2, 3, 4] }];
    const them = [...required([0, 1, 2, 3], [6]), { key: 'meditate', days: ALL }, { key: 'sleep', days: [2, 3, 4, 5, 6] }];
    expect(sharedChallenges(me, [them])).toEqual([
      { key: 'workout', days: [0, 2] },
      { key: 'meditate', days: [] },
      { key: 'sleep', days: [2, 3, 4] },
    ]);
  });

  it('for a team keeps only what every member shares with the viewer', () => {
    const me = [...required([0, 2, 4, 5], [5]), { key: 'meditate', days: ALL }];
    const a = [...required([0, 2, 4, 6], [5]), { key: 'meditate', days: ALL }];
    const b = [...required([0, 1, 4, 5], [5])];
    expect(sharedChallenges(me, [a, b])).toEqual([
      { key: 'workout', days: [0, 4] },
      { key: 'social', days: [5] },
    ]);
  });
});

describe('matchWith / labels', () => {
  it('averages over team members', () => {
    const me = required([0, 2, 4, 5], [5]);
    expect(matchWith(me, [me, required([1, 3, 5, 6], [0])]).score).toBeCloseTo((1 + 1 / 7 / 2) / 2);
    expect(matchWith(me, []).score).toBe(0);
  });

  it('labels great from 75% and good from 50%', () => {
    expect(matchLabel(0.8)).toBe('great');
    expect(matchLabel(0.75)).toBe('great');
    expect(matchLabel(0.5)).toBe('good');
    expect(matchLabel(0.49)).toBeNull();
    expect(matchPercent(0.666)).toBe(67);
  });
});
