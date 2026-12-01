import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';


import { detectLocale, isLocale, localeFromRequest, parseLocale, resolveLocale } from '@/shared/utils/locale';

describe('locale utils', () => {
  it('recognises supported locales only', () => {
    expect(isLocale('ka')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it('parses saved preferences', () => {
    expect(parseLocale('en')).toBe('en');
    expect(parseLocale('fr')).toBeNull();
    expect(parseLocale('')).toBeNull();
    expect(parseLocale(null)).toBeNull();
  });

  it('defaults to Georgian when the browser sends no language', () => {
    expect(detectLocale(null)).toBe('ka');
    expect(detectLocale('')).toBe('ka');
    expect(detectLocale('*')).toBe('ka');
  });

  it('uses Georgian when the browser lists it', () => {
    expect(detectLocale('ka-GE,ka;q=0.9,en;q=0.8')).toBe('ka');
    expect(detectLocale('en-US,en;q=0.9,ka;q=0.5')).toBe('ka');
  });

  it('uses English for any other browser language', () => {
    expect(detectLocale('en-US,en;q=0.9')).toBe('en');
    expect(detectLocale('ru-RU,ru;q=0.9')).toBe('en');
    expect(detectLocale('kab')).toBe('en');
  });

  it('prefers a saved choice over the browser', () => {
    expect(resolveLocale('en', 'ka-GE')).toBe('en');
    expect(resolveLocale('ka', 'en-US')).toBe('ka');
    expect(resolveLocale('xx', 'en-US')).toBe('en');
    expect(resolveLocale(undefined, undefined)).toBe('ka');
  });

  it('reads the language of an API request', () => {
    const withCookie = new NextRequest('http://localhost/api/today', { headers: { cookie: 'NEXT_LOCALE=en', 'accept-language': 'ka' } });
    expect(localeFromRequest(withCookie)).toBe('en');
    const browserOnly = new NextRequest('http://localhost/api/today', { headers: { 'accept-language': 'de-DE' } });
    expect(localeFromRequest(browserOnly)).toBe('en');
    expect(localeFromRequest(new NextRequest('http://localhost/api/today'))).toBe('ka');
  });
});
