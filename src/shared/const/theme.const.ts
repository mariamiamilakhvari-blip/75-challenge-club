// Brand palette as hex, for places CSS variables can't reach (PWA manifest, browser chrome, canvas drawing, contrast tests).
// White + 3 colours (Monarch Orange, Veil Blue, Green) and their shades only. Keep in sync with src/app/globals.css.
export const PALETTE = {
  white: '#FFFFFF',
  monarchOrange: '#D05B00',
  // white button text (AA)
  buttonOrange: '#B85000',
  // hover / pressed, small orange text, errors
  monarchDark: '#A94A00',
  orangeTint: '#FDF1E8',
  veilBlue: '#93A4B7',
  // input borders (3:1 on white)
  veilStrong: '#7F91A6',
  veilBorder: '#E3E8EE',
  veilTint: '#F3F5F8',
  green: '#4E9A5B',
  greenSoft: '#E4F2E6',
  greenText: '#2F6B3A',
  text: '#232A33',
  mutedText: '#5E6F84',
  darkPage: '#1B2027',
  darkCard: '#232A33',
} as const;

export const THEME_COLOR = PALETTE.monarchOrange;
export const BACKGROUND_COLOR = PALETTE.white;
