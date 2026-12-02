'use client';
import { PartyPopper } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useSaveCelebrations } from '@/features/profile/hooks/use-save-celebrations';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { CELEBRATION_SETTING_OPTIONS } from '@/shared/const/celebration.const';
import { cn } from '@/shared/lib/utils';

/** Profile → Settings → Celebrations: On / Off pill (same look as the language switcher). */
export const CelebrationsToggle = () => {
  const t = useTranslations('profile');
  const { enabled, save, saving, failed } = useSaveCelebrations();

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p id="celebrations-label" className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <PartyPopper className="size-4 text-primary" aria-hidden />
            {t('celebrations')}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t('celebrationsHint')}</p>
        </div>
        <div role="radiogroup" aria-labelledby="celebrations-label" className="inline-flex shrink-0 rounded-full bg-muted p-0.5">
          {CELEBRATION_SETTING_OPTIONS.map((option) => {
            const on = option === enabled;
            return (
              <button
                key={String(option)}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={saving}
                onClick={() => !on && void save(option)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-bold transition-all active:scale-95 disabled:opacity-60',
                  on ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t(option ? 'celebrationsOn' : 'celebrationsOff')}
              </button>
            );
          })}
        </div>
      </div>
      {failed && <ErrorNote>{t('celebrationsFailed')}</ErrorNote>}
    </div>
  );
};
