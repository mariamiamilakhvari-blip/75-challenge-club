'use client';
import { useLocale, useTranslations } from 'next-intl';

import { ErrorNote } from '@/shared/components/ui/error-note';
import { LOCALE_LABELS, LOCALES } from '@/shared/const/locale.const';
import { useChangeLocale } from '@/shared/hooks/use-change-locale';
import { cn } from '@/shared/lib/utils';

type LanguageSwitcherProps = {
  className?: string;
  // Profile → Settings shows a message when saving fails; the header stays quiet
  showError?: boolean;
};

/** ქართ / ENG pill. Saves the choice (cookie + profile) and re-renders in the new language. */
export const LanguageSwitcher = ({ className, showError = false }: LanguageSwitcherProps) => {
  const locale = useLocale();
  const t = useTranslations();
  const { change, pending, failed } = useChangeLocale();

  return (
    <div className="space-y-1">
      <div role="radiogroup" aria-label={t('header.language')} className={cn('inline-flex rounded-full bg-muted p-0.5', className)}>
        {LOCALES.map((option) => {
          const on = option === locale;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={on}
              lang={option}
              disabled={pending}
              onClick={() => !on && void change(option)}
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-bold transition-all active:scale-95 disabled:opacity-60',
                on ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {LOCALE_LABELS[option]}
            </button>
          );
        })}
      </div>
      {showError && failed && <ErrorNote>{t('profile.languageFailed')}</ErrorNote>}
    </div>
  );
};
