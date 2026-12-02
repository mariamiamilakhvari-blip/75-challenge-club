'use client';
import { useLocale } from 'next-intl';
import { useEffect, useRef } from 'react';

import { useChangeLocale } from '@/shared/hooks/use-change-locale';
import { parseLocale } from '@/shared/utils/locale';

type LocaleSyncProps = {
  // language saved on the profile ('' when never saved)
  saved: string;
};

/**
 * Keeps the profile and this device on the same language after sign-in:
 * a saved choice is applied here (new device), and the first visit stores the current one.
 */
export const LocaleSync = ({ saved }: LocaleSyncProps) => {
  const locale = useLocale();
  const { change } = useChangeLocale();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    const target = parseLocale(saved);
    if (target === locale) return;
    done.current = true;
    void change(target ?? parseLocale(locale) ?? 'ka');
  }, [saved, locale, change]);

  return null;
};
