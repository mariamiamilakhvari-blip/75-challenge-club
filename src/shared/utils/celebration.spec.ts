import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  completedToday,
  completesDay,
  milestoneFor,
  milestoneIcon,
  pickCompleteLine,
  prefersReducedMotion,
  seenMilestones,
  vibrate,
} from '@/shared/utils/celebration';

describe('milestoneFor', () => {
  it('returns the milestone on milestone days', () => {
    expect([7, 21, 30, 50, 75].map(milestoneFor)).toEqual([7, 21, 30, 50, 75]);
  });

  it('returns null on other days', () => {
    expect([0, 1, 6, 8, 22, 74, 76].map(milestoneFor)).toEqual([null, null, null, null, null, null, null]);
  });
});

describe('milestoneIcon', () => {
  it('uses a trophy for Day 75 and a flame otherwise', () => {
    expect(milestoneIcon(75)).toBe('trophy');
    expect(milestoneIcon(7)).toBe('flame');
    expect(milestoneIcon(50)).toBe('flame');
  });
});

describe('pickCompleteLine', () => {
  it('maps the random number onto a line', () => {
    expect(pickCompleteLine(() => 0)).toBe('showedUp');
    expect(pickCompleteLine(() => 0.5)).toBe('teamProud');
    expect(pickCompleteLine(() => 0.999)).toBe('keepGoing');
  });

  it('stays in range for edge values', () => {
    expect(pickCompleteLine(() => 1)).toBe('keepGoing');
    expect(pickCompleteLine(() => -1)).toBe('showedUp');
  });
});

describe('completesDay', () => {
  const items = [
    { key: 'a', done: true },
    { key: 'b', done: false },
  ];

  it('is true when the last open item is checked off', () => {
    expect(completesDay(items, 'b')).toBe(true);
  });

  it('is false while other items stay open', () => {
    expect(completesDay([...items, { key: 'c', done: false }], 'b')).toBe(false);
  });

  it('is false when the day was already complete or empty', () => {
    expect(completesDay([{ key: 'a', done: true }], 'a')).toBe(false);
    expect(completesDay([], 'a')).toBe(false);
  });
});

describe('completedToday', () => {
  it('keeps members who did everything scheduled today', () => {
    const members = [
      { id: '1', todayDone: 3, todayTotal: 3 },
      { id: '2', todayDone: 1, todayTotal: 3 },
      { id: '3', todayDone: 0, todayTotal: 0 },
    ];
    expect(completedToday(members).map((m) => m.id)).toEqual(['1']);
  });
});

describe('seenMilestones', () => {
  it('only returns days of the current attempt', () => {
    const seen = [
      { attempt: '2026-10-01', day: 7 },
      { attempt: '2026-11-01', day: 7 },
      { attempt: '2026-11-01', day: 21 },
    ];
    expect(seenMilestones(seen, '2026-11-01')).toEqual([7, 21]);
    expect(seenMilestones(seen, '')).toEqual([]);
  });
});

describe('vibrate', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('vibrates when supported', () => {
    const spy = vi.fn();
    vi.stubGlobal('navigator', { vibrate: spy });
    vibrate(10);
    expect(spy).toHaveBeenCalledWith(10);
  });

  it('does nothing without support or when it throws', () => {
    vi.stubGlobal('navigator', {});
    expect(() => vibrate(10)).not.toThrow();
    vi.stubGlobal('navigator', { vibrate: () => { throw new Error('blocked'); } });
    expect(() => vibrate(10)).not.toThrow();
  });
});

describe('prefersReducedMotion', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads the media query', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    expect(prefersReducedMotion()).toBe(true);
  });

  it('is false when matchMedia is missing', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(prefersReducedMotion()).toBe(false);
  });
});
