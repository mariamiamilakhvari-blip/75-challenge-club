'use client';
import { Download, Share, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/shared/components/ui/button';
import { useInstallPrompt } from '@/shared/hooks/use-install-prompt';

/** Small, dismissible "Install the app" card above the tab bar (signed-in screens only). */
export const InstallPrompt = () => {
  const t = useTranslations('pwa.install');
  const { mode, install, dismiss } = useInstallPrompt();
  if (!mode) return null;

  return (
    <aside
      aria-label={t('title')}
      className="fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg animate-rise"
    >
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
        {mode === 'ios' ? <Share className="size-5" /> : <Download className="size-5" />}
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="font-semibold leading-snug">{t('title')}</p>
        <p className="text-sm text-muted-foreground">{mode === 'ios' ? t('iosHint') : t('text')}</p>
        {mode === 'android' && (
          <Button size="sm" className="rounded-full active:scale-95" onClick={() => void install()}>
            {t('button')}
          </Button>
        )}
      </div>
      <button type="button" onClick={dismiss} aria-label={t('dismiss')} className="-m-1 rounded-full p-1 text-muted-foreground hover:text-foreground">
        <X className="size-4" aria-hidden />
      </button>
    </aside>
  );
};
