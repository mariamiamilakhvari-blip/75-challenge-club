// Safe for the browser: icon ids only (no bonus content). bonus.const.ts (server-only) picks one per bonus,
// the API sends it with an unlocked bonus, and BonusIcon maps it to a Lucide icon (Gift when unknown).
export type BonusIconId = 'monitor-off' | 'utensils-crossed' | 'sunrise' | 'brain' | 'trees';
