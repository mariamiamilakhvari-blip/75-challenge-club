import { describe, expect, it } from 'vitest';

import { bonusKeyFromPlan, bonusPlanKey, isJoinablePlan, normalizePlanDetails, planPrompt } from '@/shared/utils/plan-rules';

describe('plan rules', () => {
  it('has a prompt per special challenge and a default for the rest', () => {
    expect(planPrompt('social').id).toBe('social');
    expect(planPrompt('workout').id).toBe('workout');
    expect(planPrompt('read').id).toBe('read');
    expect(planPrompt('water').id).toBe('default');
  });

  it('maps bonus team-session plans to their own joinable prompt', () => {
    expect(bonusPlanKey('neuro-board')).toBe('bonus:neuro-board');
    expect(bonusKeyFromPlan('bonus:neuro-board')).toBe('neuro-board');
    expect(bonusKeyFromPlan('bonus:')).toBeNull();
    expect(bonusKeyFromPlan('workout')).toBeNull();
    expect(planPrompt('bonus:neuro-board').id).toBe('teamSession');
    expect(isJoinablePlan('bonus:neuro-board')).toBe(true);
    expect(normalizePlanDetails('bonus:neuro-board', { place: 'Park', when: 'Sat 10:00' })?.place).toBe('Park');
    expect(normalizePlanDetails('bonus:neuro-board', { note: 'x' })).toBeNull();
  });

  it('allows "I\'m in" only on social and workout plans', () => {
    expect(isJoinablePlan('social')).toBe(true);
    expect(isJoinablePlan('workout')).toBe(true);
    expect(isJoinablePlan('read')).toBe(false);
    expect(isJoinablePlan('custom-guitar-ab12')).toBe(false);
  });

  it('requires the prompt fields and drops fields the prompt does not ask for', () => {
    expect(normalizePlanDetails('workout', { place: 'Gym' })).toBeNull();
    expect(normalizePlanDetails('workout', { place: ' Gym ', activity: 'Yoga', book: 'ignored' })).toEqual({
      place: 'Gym', when: '', activity: 'Yoga', book: '', author: '', note: '',
    });
    expect(normalizePlanDetails('read', { author: 'Haig' })).toBeNull();
    expect(normalizePlanDetails('read', { book: 'Dune' })?.book).toBe('Dune');
    expect(normalizePlanDetails('social', { place: '  ' })).toBeNull();
    expect(normalizePlanDetails('water', { note: '' })).toBeNull();
    expect(normalizePlanDetails('water', { note: 'Bottle on desk' })?.note).toBe('Bottle on desk');
  });
});
