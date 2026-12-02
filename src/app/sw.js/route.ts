import { CACHE_PREFIX, OFFLINE_PATH, PRECACHE_URLS } from '@/shared/const/pwa.const';
import { serviceWorkerScript } from '@/shared/utils/pwa';

// new version per deployment (Vercel sets the commit SHA); locally, per server start
const VERSION = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? `dev-${Date.now()}`;

export const dynamic = 'force-dynamic';

export function GET() {
  const body = serviceWorkerScript({ version: VERSION, cachePrefix: CACHE_PREFIX, offlinePath: OFFLINE_PATH, precache: PRECACHE_URLS });
  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      // browsers must always fetch the latest worker so new deployments roll out
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  });
}
