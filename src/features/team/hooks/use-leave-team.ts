'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { http } from '@/shared/lib/http';

export const useLeaveTeam = (onLeft: () => Promise<void> | void) => {
  const t = useTranslations('team.leave');
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const leave = async () => {
    setLeaving(true);
    setError(null);
    try {
      await http.post('/teams/leave');
      await onLeft();
    } catch {
      setError(t('failed'));
    } finally {
      setLeaving(false);
    }
  };

  return { leave, leaving, error };
};
