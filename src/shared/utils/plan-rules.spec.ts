import { describe, expect, it } from 'vitest';

import { allowsNotes, isJoinablePlan, normalizePlanDetails, planPrompt } from '@/shared/utils/plan-rules';

describe('plan rules', () => {
  it('allows notes and plans only on workout, social and read', () => {
    for (const key of ['workout', 'social', 'read']) expect(allowsNotes(key)).toBe(true);
    for (const key of ['water', 'no-junk', 'doomscroll', 'meditate', 'sleep', 'skill', 'no-alcohol']) expect(allowsNotes(key)).toBe(false);
  });

  it('has a prompt per note challenge and none for the rest', () => {
    expect(planPrompt('social')?.id).toBe('social');
    expect(planPrompt('workout')?.id).toBe('workout');
    expect(planPrompt('read')?.id).toBe('read');
    expect(planPrompt('water')).toBeNull();
  });

  it('allows "I\'m in" only on social and workout plans', () => {
    expect(isJoinablePlan('social')).toBe(true);
    expect(isJoinablePlan('workout')).toBe(true);
    expect(isJoinablePlan('read')).toBe(false);
    expect(isJoinablePlan('guitar')).toBe(false);
  });

  it('requires the prompt fields and drops fields the prompt does not ask for', () => {
    expect(normalizePlanDetails('workout', { place: 'Gym' })).toBeNull();
    expect(normalizePlanDetails('workout', { place: ' Gym ', activity: 'Yoga', book: 'ignored' })).toEqual({
      place: 'Gym', when: '', activity: 'Yoga', book: '', author: '', note: '',
    });
    expect(normalizePlanDetails('read', { author: 'Haig' })).toBeNull();
    expect(normalizePlanDetails('read', { book: 'Dune' })?.book).toBe('Dune');
    expect(normalizePlanDetails('social', { place: '  ' })).toBeNull();
    expect(normalizePlanDetails('water', { note: 'Bottle on desk' })).toBeNull();
  });
});
