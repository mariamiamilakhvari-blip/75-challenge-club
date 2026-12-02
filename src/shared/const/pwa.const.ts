// Installable app (PWA): manifest, service worker and install prompt settings.
export const APP_SHORT_NAME = '75 Club';

export const PWA_START_URL = '/today';
export const OFFLINE_PATH = '/offline';
export const SERVICE_WORKER_PATH = '/sw.js';

export const PWA_ICONS = {
  icon192: '/icons/icon-192.png',
  icon512: '/icons/icon-512.png',
  maskable512: '/icons/icon-maskable-512.png',
  apple: '/icons/apple-touch-icon.png',
} as const;

// the service worker caches only these same-origin, content-hashed or public static files
export const CACHEABLE_PREFIXES = ['/_next/static/', '/icons/'];
export const CACHEABLE_FILES = ['/favicon.ico', OFFLINE_PATH];

// never cached, never served from cache: API (incl. auth, payments, private photos) and auth pages
export const NEVER_CACHE_PREFIXES = ['/api/', '/sign-in', '/sign-up'];

// files fetched when the service worker installs, so the offline page works without a network
export const PRECACHE_URLS = [OFFLINE_PATH, PWA_ICONS.icon192, '/favicon.ico'];

export const CACHE_PREFIX = '75club-';

// install banner: hidden for this long after "Not now"
export const INSTALL_DISMISS_DAYS = 14;
export const INSTALL_DISMISSED_KEY = '75club:install-dismissed-at';
