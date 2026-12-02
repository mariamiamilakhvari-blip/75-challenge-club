// Safe for the browser: limits only, no bonus content (that stays in bonus.const.ts, server-only).
export const MAX_BONUS_COMMENT_LENGTH = 140;

// upload limits for the optional proof photo (client resizes before sending)
export const BONUS_PHOTO_MAX_DIMENSION = 1280;
export const BONUS_PHOTO_MAX_BYTES = 2_500_000;

// private journal answers (reflection, Day 15 letter, next-75-days goal)
export const MAX_BONUS_REFLECTION_LENGTH = 500;
export const MAX_BONUS_LETTER_LENGTH = 1000;
export const MAX_BONUS_GOAL_LENGTH = 300;

// minutes logged per day (morning goal hour, neuro board)
export const MAX_BONUS_MINUTES_PER_DAY = 240;
