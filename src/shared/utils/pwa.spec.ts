import { describe, expect, it } from 'vitest';

import { cacheName, fetchStrategy, installDismissed, isIosSafari, serviceWorkerScript } from '@/shared/utils/pwa';

const req = (pathname: string, extra: Partial<{ sameOrigin: boolean; method: string; navigation: boolean }> = {}) =>
  fetchStrategy({ pathname, sameOrigin: true, method: 'GET', navigation: false, ...extra });

describe('pwa fetch strategy', () => {
  it('caches content-hashed and public static files only', () => {
    expect(req('/_next/static/chunks/app.js')).toBe('cache-first');
    expect(req('/_next/static/media/font.woff2')).toBe('cache-first');
    expect(req('/icons/icon-192.png')).toBe('cache-first');
    expect(req('/offline')).toBe('cache-first');
  });

  it('never caches API, auth, payments, photos or other origins', () => {
    expect(req('/api/today')).toBe('network');
    expect(req('/api/auth/session')).toBe('network');
    expect(req('/api/billing/checkout', { method: 'POST' })).toBe('network');
    expect(req('/api/journey/photos/abc')).toBe('network');
    expect(req('/api/bonuses/photos/abc')).toBe('network');
    expect(req('/checkout', { sameOrigin: false })).toBe('network');
    expect(req('/sign-in', { navigation: true })).toBe('network');
    expect(req('/sign-up', { navigation: true })).toBe('network');
  });

  it('sends page navigations to the network with the offline page as fallback', () => {
    expect(req('/today', { navigation: true })).toBe('navigate');
    expect(req('/team', { navigation: true })).toBe('navigate');
    expect(req('/today')).toBe('network');
  });

  it('names caches per deployment', () => {
    expect(cacheName('75club-', 'abc123')).toBe('75club-abc123');
  });
});

describe('install prompt rules', () => {
  it('detects Safari on iPhone and iPad only', () => {
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1')).toBe(true);
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) CriOS/131.0 Mobile Safari/604.1')).toBe(false);
    expect(isIosSafari('Mozilla/5.0 (Linux; Android 15) Chrome/131.0 Mobile Safari/537.36')).toBe(false);
  });

  it('stays hidden for 14 days after "Not now"', () => {
    const now = Date.UTC(2026, 11, 3);
    expect(installDismissed(null, now)).toBe(false);
    expect(installDismissed(now - 13 * 86_400_000, now)).toBe(true);
    expect(installDismissed(now - 14 * 86_400_000, now)).toBe(false);
    expect(installDismissed(Number.NaN, now)).toBe(false);
  });
});

describe('service worker script', () => {
  const script = serviceWorkerScript({ version: 'abc', cachePrefix: '75club-', offlinePath: '/offline', precache: ['/offline'] });

  it('is valid JavaScript with a per-deployment cache and the shared rules', () => {
    expect(() => new Function(script)).not.toThrow();
    expect(script).toContain('"cache":"75club-abc"');
    expect(script).toContain('"/api/"');
    expect(script).toContain('skipWaiting');
    expect(script).toContain("addEventListener('fetch'");
  });
});
