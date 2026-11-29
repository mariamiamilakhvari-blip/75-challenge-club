import { describe, expect, it } from 'vitest';

import { canAddJourneyPhoto, journeyFolder, journeyPrompt } from '@/shared/utils/journey';

describe('journey rules', () => {
  it('stores photos per user under the journey folder', () => {
    expect(journeyFolder('abc')).toBe('75-challenge-club/journey/abc');
  });

  it('allows the start photo on days 1–3 and the finish photo from day 75', () => {
    expect([1, 2, 3, 4].map((day) => canAddJourneyPhoto('start', day))).toEqual([true, true, true, false]);
    expect([74, 75].map((day) => canAddJourneyPhoto('finish', day))).toEqual([false, true]);
  });

  it('prompts for the start photo on day 1 and the finish photo on day 75, only while missing', () => {
    expect(journeyPrompt(1, { start: false, finish: false })).toBe('start');
    expect(journeyPrompt(1, { start: true, finish: false })).toBeNull();
    expect(journeyPrompt(2, { start: false, finish: false })).toBeNull();
    expect(journeyPrompt(75, { start: true, finish: false })).toBe('finish');
    expect(journeyPrompt(75, { start: false, finish: true })).toBeNull();
  });
});
