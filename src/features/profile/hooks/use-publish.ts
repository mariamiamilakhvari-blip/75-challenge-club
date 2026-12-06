'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import { PublishResult } from '@/features/team/types/team.types';
import { http } from '@/shared/lib/http';

// API error code → message key (picker.*)
const ERROR_KEYS: Record<string, string> = {
  MISSING_REQUIRED: 'publishMissing',
};

export const usePublish = () => {
  const t = useTranslations('picker');
  const { setProfile } = useProfileStore();
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const publish = async (): Promise<PublishResult | null> => {
    setPublishing(true);
    setError(null);
    try {
      const data = await http.post<PublishResult>('/profile/publish');
      setProfile(data);
      return data;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'publishFailed'));
      return null;
    } finally {
      setPublishing(false);
    }
  };

  return { publish, publishing, error };
};
