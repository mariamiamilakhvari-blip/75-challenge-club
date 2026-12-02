// Brand palette as hex, for places CSS variables can't reach (PWA manifest, browser chrome, canvas drawing, contrast tests).
// White + Blue (main) + Orange (small accent) + Green (completion only), with shades. Keep in sync with src/app/globals.css.
export const PALETTE = {
  white: '#FFFFFF',
  blue: '#3A6DAF',
  blueHover: '#2E5A92',
  blueTint: '#EBF1F9',
  blueOutline: '#658DC1',
  // calm neutrals: panels, inputs, "not yet" avatars, inactive borders
  calm: '#EEF2F7',
  border: '#E6EBF1',
  // "not yet" outlines and input borders (3:1)
  outline: '#8794A6',
  orange: '#E57D37',
  // Day number, orange icons (3:1 on white and the blue tint)
  orangeStrong: '#D07232',
  // orange text, errors (AA)
  orangeText: '#AD551A',
  orangeTint: '#FDF0E7',
  green: '#4E9A5B',
  greenSoft: '#E4F2E6',
  greenText: '#2F6B3A',
  text: '#1F2A3A',
  mutedText: '#5B6B80',
  darkPage: '#141C27',
  darkCard: '#1F2A3A',
} as const;

export const THEME_COLOR = PALETTE.blue;
export const BACKGROUND_COLOR = PALETTE.white;
