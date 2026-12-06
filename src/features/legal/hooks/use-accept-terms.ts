'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import { Profile } from '@/features/profile/types/profile.types';
import { http } from '@/shared/lib/http';

/** Saves the Terms/Privacy consent date for accounts that don't have one yet. */
export const useAcceptTerms = () => {
  const t = useTranslations('legal.consent');
  const { setProfile } = useProfileStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      setProfile(await http.put<Profile>('/profile/consent', { accepted: true }));
    } catch {
      setError(t('saveFailed'));
    } finally {
      setBusy(false);
    }
  };

  return { accept, busy, error };
};
