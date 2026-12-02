'use client';
import { WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/shared/components/ui/button';

/** Shown by the service worker when a page can't load without internet. */
export const OfflineScreen = () => {
  const t = useTranslations();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
        <WifiOff className="size-8" />
      </span>
      <h1 className="text-2xl font-extrabold">{t('pwa.offline.title')}</h1>
      <p className="text-sm text-muted-foreground">{t('pwa.offline.text')}</p>
      <Button className="h-12 rounded-full px-8 text-base font-semibold active:scale-95" onClick={() => window.location.reload()}>
        {t('common.tryAgain')}
      </Button>
    </main>
  );
};
