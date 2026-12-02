import { PALETTE } from '@/shared/const/theme.const';

// Celebrations (PRD 11). Ids and numbers only: texts live in messages/*.json under `celebration`.

// full-screen milestone days, shown once per attempt
export const MILESTONE_DAYS = [7, 21, 30, 50, 75] as const;
export type MilestoneDay = (typeof MILESTONE_DAYS)[number];

// the last milestone gets a Trophy; the others a Flame
export const FINAL_MILESTONE_DAY: MilestoneDay = 75;
export type MilestoneIcon = 'flame' | 'trophy';

// random encouragement on the "Day N complete" card → celebration.lines.<key>
export const COMPLETE_LINE_KEYS = ['showedUp', 'stronger', 'teamProud', 'smallSteps', 'keepGoing'] as const;
export type CompleteLineKey = (typeof COMPLETE_LINE_KEYS)[number];

// Profile → Settings → Celebrations pill: On, Off
export const CELEBRATION_SETTING_OPTIONS = [true, false];

export const COMPLETE_CARD_MS = 3000;
export const CHECK_POP_MS = 300;
export const HAPTIC_TAP_MS = 10;

// brand palette only: Monarch Orange and its shades, with a little Veil Blue
export const CONFETTI_COLORS = [PALETTE.monarchOrange, PALETTE.buttonOrange, PALETTE.monarchDark, PALETTE.veilBlue];
export const CONFETTI_PARTICLES = 70;
// ~1 s of flight at 60 fps
export const CONFETTI_TICKS = 60;

// Instagram story size for the milestone share image
export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;
export const STORY_COLORS = {
  background: PALETTE.white,
  accent: PALETTE.monarchOrange,
  accentSoft: PALETTE.orangeTint,
  // Day 75 trophy = completion
  success: PALETTE.green,
  foreground: PALETTE.text,
  muted: PALETTE.mutedText,
  onAccent: PALETTE.white,
};

// Lucide icon paths (24×24 viewBox, stroke 2) so the share image draws the same icons as the UI
export const MILESTONE_ICON_PATHS: Record<MilestoneIcon, string[]> = {
  flame: ['M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4'],
  trophy: [
    'M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978',
    'M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978',
    'M18 9h1.5a1 1 0 0 0 0-5H18',
    'M4 22h16',
    'M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z',
    'M6 9H4.5a1 1 0 0 1 0-5H6',
  ],
};
