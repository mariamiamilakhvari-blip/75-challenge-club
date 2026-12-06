'use client';
import { Languages } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { CelebrationsToggle } from '@/features/profile/components/celebrations-toggle';
import { MyDataSection } from '@/features/profile/components/my-data-section';
import { LanguageSwitcher } from '@/shared/components/layout/language-switcher';

/** Profile → Settings. The language is saved on the profile, so it follows the user to every device. */
export const SettingsSection = () => {
  const t = useTranslations('profile');

  return (
    <section aria-labelledby="settings-heading" className="animate-rise animate-rise-3 space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 id="settings-heading" className="text-lg font-bold text-foreground">
        {t('settings')}
      </h2>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Languages className="size-4 text-primary" aria-hidden />
            {t('language')}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t('languageHint')}</p>
        </div>
        <LanguageSwitcher className="shrink-0" showError />
      </div>
      <CelebrationsToggle />
      <MyDataSection />
    </section>
  );
};
