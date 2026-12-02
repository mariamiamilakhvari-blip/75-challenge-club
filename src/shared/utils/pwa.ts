import { CACHEABLE_FILES, CACHEABLE_PREFIXES, INSTALL_DISMISS_DAYS, NEVER_CACHE_PREFIXES } from '@/shared/const/pwa.const';

const MS_PER_DAY = 86_400_000;

// cache-first: content-hashed / public static files · navigate: network, offline page as fallback · network: never cached
export type FetchStrategy = 'cache-first' | 'navigate' | 'network';

export type FetchRequestInfo = {
  pathname: string;
  sameOrigin: boolean;
  method: string;
  navigation: boolean;
};

export type FetchRules = {
  never: string[];
  prefixes: string[];
  files: string[];
};

export const FETCH_RULES: FetchRules = { never: NEVER_CACHE_PREFIXES, prefixes: CACHEABLE_PREFIXES, files: CACHEABLE_FILES };

/**
 * How the service worker handles a request. Private data (API, auth, payments, photos) and other origins
 * (Google sign-in, Dodo checkout, Cloudinary) always go to the network. Pages are never cached.
 * Self-contained (no imports, builtins only): its source is embedded in the service worker script.
 */
export function fetchStrategyWith(rules: FetchRules, req: FetchRequestInfo): FetchStrategy {
  if (req.method !== 'GET' || !req.sameOrigin) return 'network';
  if (rules.never.some((p) => req.pathname.startsWith(p))) return 'network';
  if (req.navigation) return 'navigate';
  if (rules.prefixes.some((p) => req.pathname.startsWith(p)) || rules.files.includes(req.pathname)) return 'cache-first';
  return 'network';
}

export function fetchStrategy(req: FetchRequestInfo): FetchStrategy {
  return fetchStrategyWith(FETCH_RULES, req);
}

/** The service worker cache name for one deployment; older names are deleted when a new worker activates. */
export function cacheName(prefix: string, version: string): string {
  return `${prefix}${version}`;
}

export function isIosSafari(userAgent: string): boolean {
  const ios = /iPhone|iPad|iPod/.test(userAgent);
  // Chrome / Firefox / Edge on iOS can't add to the home screen the same way
  const otherBrowser = /CriOS|FxiOS|EdgiOS/.test(userAgent);
  return ios && !otherBrowser;
}

/** True while the install banner should stay hidden after "Not now". */
export function installDismissed(dismissedAt: number | null, now: number): boolean {
  if (dismissedAt === null || Number.isNaN(dismissedAt)) return false;
  return now - dismissedAt < INSTALL_DISMISS_DAYS * MS_PER_DAY;
}

type ServiceWorkerInput = {
  version: string;
  cachePrefix: string;
  offlinePath: string;
  precache: string[];
};

/** The service worker source for one deployment (served at /sw.js by src/app/sw.js/route.ts). */
export function serviceWorkerScript({ version, cachePrefix, offlinePath, precache }: ServiceWorkerInput): string {
  const config = { cache: cacheName(cachePrefix, version), prefix: cachePrefix, offline: offlinePath, precache, rules: FETCH_RULES };
  return `// 75 Challenge Club service worker · ${version}
const CONFIG = ${JSON.stringify(config)};
const strategy = ${fetchStrategyWith.toString()};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CONFIG.cache).then((cache) => cache.addAll(CONFIG.precache)));
  // a new deployment takes over right away instead of waiting for every tab to close
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CONFIG.prefix) && k !== CONFIG.cache).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  const how = strategy(CONFIG.rules, {
    pathname: url.pathname,
    sameOrigin: url.origin === self.location.origin,
    method: request.method,
    navigation: request.mode === 'navigate',
  });
  if (how === 'cache-first') {
    event.respondWith(
      caches.open(CONFIG.cache).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') cache.put(request, response.clone());
        return response;
      })
    );
  } else if (how === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(CONFIG.offline)) || Response.error()));
  }
});
`;
}
