'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import { Profile } from '@/features/profile/types/profile.types';
import { UpdateChallengesType } from '@/features/profile/validations/profile.validation';
import { http } from '@/shared/lib/http';

// API error code → message key (picker.*)
const ERROR_KEYS: Record<string, string> = {
  INVALID_DAYS: 'invalidDays',
  INVALID_CHALLENGE: 'invalidChallenge',
  MISSING_REQUIRED: 'missingRequired',
};

export const useSaveChallenges = () => {
  const t = useTranslations('picker');
  const { setProfile } = useProfileStore();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveChallenges = async (input: UpdateChallengesType): Promise<Profile | null> => {
    setSaving(true);
    setError(null);
    try {
      const data = await http.put<Profile>('/profile/challenges', input);
      setProfile(data);
      return data;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'saveFailed'));
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { saveChallenges, saving, error };
};
