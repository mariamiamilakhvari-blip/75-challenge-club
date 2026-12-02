// Brand palette as hex, for places CSS variables can't reach (PWA manifest, browser chrome, canvas drawing).
// Keep in sync with the tokens in src/app/globals.css.
export const PALETTE = {
  wingLight: '#FDDAB8',
  veilBlue: '#93A4B7',
  monarchOrange: '#D05B00',
  monarchDark: '#A94A00',
  orangeText: '#9A4300',
  page: '#FFF7EF',
  text: '#232A33',
  mutedText: '#4F5E71',
  darkPage: '#1B2027',
  white: '#FFFFFF',
} as const;

export const THEME_COLOR = PALETTE.monarchOrange;
export const BACKGROUND_COLOR = PALETTE.page;
