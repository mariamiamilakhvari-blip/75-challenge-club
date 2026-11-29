// Safe for the browser: limits only, no bonus content (that stays in bonus.const.ts, server-only).
export const MAX_BONUS_COMMENT_LENGTH = 140;

// upload limits for the optional proof photo (client resizes before sending)
export const BONUS_PHOTO_MAX_DIMENSION = 1280;
export const BONUS_PHOTO_MAX_BYTES = 2_500_000;
