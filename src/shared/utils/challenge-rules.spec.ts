import { describe, expect, it } from 'vitest';

import {
  challengeKind,
  exceptionNoun,
  initialDays,
  isMonthly,
  isRequired,
  keepPresets,
  missingRequired,
  normalizeDays,
} from '@/shared/utils/challenge-rules';

describe('challenge rules', () => {
  it('classifies kinds', () => {
    expect(challengeKind('water')).toBe('daily');
    expect(challengeKind('workout')).toBe('scheduled');
    expect(challengeKind('no-junk')).toBe('monthly');
    expect(isMonthly('no-alcohol')).toBe(true);
    expect(isMonthly('read')).toBe(false);
  });

  it('forces daily and monthly to all 7 days', () => {
    expect(normalizeDays('water', [1])).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(normalizeDays('no-junk', [])).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('enforces exact count for scheduled', () => {
    expect(normalizeDays('workout', [4, 0, 2, 5])).toEqual([0, 2, 4, 5]);
    expect(normalizeDays('workout', [0, 2, 4])).toBeNull();
    expect(normalizeDays('sleep', [0, 1, 2, 3, 4])).toEqual([0, 1, 2, 3, 4]);
    expect(normalizeDays('sleep', [0, 1, 2, 3, 4, 5])).toBeNull();
    expect(normalizeDays('social', [6])).toEqual([6]);
    expect(normalizeDays('social', [5, 6])).toBeNull();
    expect(normalizeDays('skill', [1, 1, 2, 3])).toBeNull();
  });

  it('rejects days for keys that are not a preset', () => {
    expect(normalizeDays('custom-x', [3])).toBeNull();
  });

  it('keeps only the fixed presets', () => {
    const list = [
      { key: 'water', days: [0] },
      { key: 'custom-walk-ab12', days: [6] },
      { key: 'sleep', days: [1] },
    ];
    expect(keepPresets(list).map((c) => c.key)).toEqual(['water', 'sleep']);
  });

  it('names monthly exceptions', () => {
    expect(exceptionNoun('no-junk')).toBe('cheat');
    expect(exceptionNoun('no-alcohol')).toBe('drink');
  });

  it('provides initial days', () => {
    expect(initialDays('workout')).toHaveLength(4);
    expect(initialDays('social')).toHaveLength(1);
    expect(initialDays('water')).toHaveLength(7);
  });

  it('knows the five required challenges', () => {
    expect(['water', 'workout', 'no-junk', 'read', 'social'].every(isRequired)).toBe(true);
    expect(isRequired('sleep')).toBe(false);
    expect(isRequired('guitar')).toBe(false);
  });

  it('lists missing required keys in display order', () => {
    expect(missingRequired(['water', 'workout', 'no-junk', 'read', 'social', 'sleep'])).toEqual([]);
    expect(missingRequired(['read', 'sleep'])).toEqual(['water', 'workout', 'no-junk', 'social']);
  });
});
