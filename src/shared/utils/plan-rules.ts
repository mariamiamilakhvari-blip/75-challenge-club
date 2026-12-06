import { NOTE_CHALLENGE_KEYS } from '@/shared/const/challenge.const';
import { PLAN_PROMPTS, PlanFieldName, PlanPrompt } from '@/shared/const/plan.const';

export type PlanDetails = Record<PlanFieldName, string>;

/** Workout, social and read: optional check-in note, team plans and comments. Everything else: one tap, no notes. */
export function allowsNotes(challengeKey: string): boolean {
  return NOTE_CHALLENGE_KEYS.includes(challengeKey);
}

export function planPrompt(challengeKey: string): PlanPrompt | null {
  return allowsNotes(challengeKey) ? (PLAN_PROMPTS[challengeKey] ?? null) : null;
}

export function isJoinablePlan(challengeKey: string): boolean {
  return planPrompt(challengeKey)?.joinable ?? false;
}

/**
 * Keeps only the fields the challenge's prompt asks for (trimmed).
 * Returns null when a required field is empty or the challenge has no plans.
 */
export function normalizePlanDetails(challengeKey: string, input: Partial<PlanDetails>): PlanDetails | null {
  const prompt = planPrompt(challengeKey);
  if (!prompt) return null;
  const details: PlanDetails = { place: '', when: '', activity: '', book: '', author: '', note: '' };
  for (const field of prompt.fields) {
    const value = (input[field.name] ?? '').trim();
    if (field.required && !value) return null;
    details[field.name] = value;
  }
  return details;
}
