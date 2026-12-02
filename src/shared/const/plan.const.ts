export type PlanFieldName = 'place' | 'when' | 'activity' | 'book' | 'author' | 'note';

export type PlanField = {
  name: PlanFieldName;
  required?: boolean;
};

// texts: messages/*.json → team.planPrompts.<id> (the note field: team.planPrompts.note)
export type PlanPromptId = 'social' | 'workout' | 'read' | 'default';

export type PlanPrompt = {
  id: PlanPromptId;
  fields: PlanField[];
  // teammates can tap "I'm in" on these plans
  joinable: boolean;
};

export const PLAN_FIELD_NAMES: PlanFieldName[] = ['place', 'when', 'activity', 'book', 'author', 'note'];

export const MAX_PLAN_FIELD_LENGTH = 80;

export const MAX_PLAN_NOTE_LENGTH = 140;

export const MAX_REPLY_LENGTH = 140;

// plans older than this drop out of the team board
export const PLAN_FEED_DAYS = 7;

const NOTE_FIELD: PlanField = { name: 'note' };

export const PLAN_PROMPTS: Record<string, PlanPrompt> = {
  social: {
    id: 'social',
    joinable: true,
    fields: [{ name: 'place', required: true }, { name: 'when' }, NOTE_FIELD],
  },
  workout: {
    id: 'workout',
    joinable: true,
    fields: [{ name: 'place', required: true }, { name: 'activity', required: true }, { name: 'when' }, NOTE_FIELD],
  },
  read: {
    id: 'read',
    joinable: false,
    fields: [{ name: 'book', required: true }, { name: 'author' }, NOTE_FIELD],
  },
};

export const DEFAULT_PLAN_PROMPT: PlanPrompt = {
  id: 'default',
  joinable: false,
  fields: [{ ...NOTE_FIELD, required: true }],
};
