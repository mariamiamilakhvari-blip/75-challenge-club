'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Locale } from '@/shared/const/locale.const';
import { http } from '@/shared/lib/http';

/**
 * Saves the language (cookie, plus the profile when signed in) and re-renders the page in it.
 * The server sets the cookie, so the next request already uses the new language.
 */
export const useChangeLocale = () => {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = async (locale: Locale): Promise<boolean> => {
    setSaving(true);
    setFailed(false);
    try {
      await http.put('/profile/language', { language: locale });
      startTransition(() => router.refresh());
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { change, pending: saving || refreshing, failed };
};
