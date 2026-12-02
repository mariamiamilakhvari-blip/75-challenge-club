import { Geist_Mono, Noto_Sans_Georgian, Plus_Jakarta_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { ServiceWorkerRegister } from '@/shared/components/layout/service-worker-register';
import { APP_NAME } from '@/shared/const/app.const';
import { APP_SHORT_NAME, PWA_ICONS } from '@/shared/const/pwa.const';
import { PALETTE } from '@/shared/const/theme.const';
import { i18n } from '@/shared/lib/i18n';
import { ThemeProvider } from '@/shared/providers/theme-provider';
import { parseLocale } from '@/shared/utils/locale';

import type { Metadata, Viewport } from 'next';

import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const jakartaHeading = Plus_Jakarta_Sans({
  variable: '--font-jakarta-heading',
  subsets: ['latin'],
  weight: ['700', '800'],
});

// Plus Jakarta Sans has no Georgian glyphs; the font stack falls back to Noto Sans Georgian for them
const georgian = Noto_Sans_Georgian({
  variable: '--font-georgian',
  subsets: ['georgian'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const OG_LOCALES = { ka: 'ka_GE', en: 'en_US' } as const;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: PALETTE.blue },
    { media: '(prefers-color-scheme: dark)', color: PALETTE.darkPage },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = parseLocale(await getLocale()) ?? 'ka';
  const t = await getTranslations('meta');
  return {
    title: { default: t('pages.home.title'), template: `%s · ${APP_NAME}` },
    description: t('description'),
    applicationName: APP_NAME,
    appleWebApp: { capable: true, title: APP_SHORT_NAME, statusBarStyle: 'default' },
    icons: {
      icon: [{ url: '/favicon.ico' }, { url: PWA_ICONS.icon192, sizes: '192x192', type: 'image/png' }],
      apple: [{ url: PWA_ICONS.apple, sizes: '180x180' }],
    },
    // older iOS versions only read the apple-prefixed tag
    other: { 'apple-mobile-web-app-capable': 'yes' },
    openGraph: { siteName: APP_NAME, locale: OG_LOCALES[locale], type: 'website' },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = parseLocale(await getLocale()) ?? 'ka';

  return (
    <html
      lang={locale}
      className={`${jakarta.variable} ${jakartaHeading.variable} ${georgian.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background">
        <NextIntlClientProvider locale={locale} messages={i18n.clientMessages(locale)}>
          <ThemeProvider>{children}</ThemeProvider>
          <ServiceWorkerRegister />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
