'use client';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect } from 'react';

import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import { Profile } from '@/features/profile/types/profile.types';
import { http } from '@/shared/lib/http';

export const useMyProfile = () => {
  const t = useTranslations('profile');
  const { profile, loading, error, setProfile, setLoading, setError } = useProfileStore();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await http.get<Profile>('/profile/me');
      setProfile(data);
    } catch {
      setError(t('loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [setProfile, setLoading, setError, t]);

  useEffect(() => {
    void load();
  }, [load]);

  return { profile, loading, error, reload: load };
};
