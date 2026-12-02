import { APP_NAME } from '@/shared/const/app.const';
import { APP_SHORT_NAME, PWA_ICONS, PWA_START_URL } from '@/shared/const/pwa.const';
import { BACKGROUND_COLOR, THEME_COLOR } from '@/shared/const/theme.const';

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: APP_NAME,
    short_name: APP_SHORT_NAME,
    start_url: PWA_START_URL,
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    theme_color: THEME_COLOR,
    background_color: BACKGROUND_COLOR,
    icons: [
      { src: PWA_ICONS.icon192, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: PWA_ICONS.icon512, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: PWA_ICONS.maskable512, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
