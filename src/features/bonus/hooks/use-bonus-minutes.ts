'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusMinutesType } from '@/features/bonus/validations/bonus.validation';
import { http } from '@/shared/lib/http';

// API error code → message key (bonus.*)
const ERROR_KEYS: Record<string, string> = {
  BONUS_MISSED: 'closed',
  NOT_FOUND: 'closed',
};

/** Logs today's minutes for a bonus (morning goal hour, neuro board). */
export const useBonusMinutes = (onDone: () => Promise<void> | void) => {
  const t = useTranslations('bonus');
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const log = async (key: string, input: BonusMinutesType): Promise<boolean> => {
    setPendingKey(key);
    setError(null);
    try {
      await http.put<UnlockedBonus>(`/bonuses/${key}/minutes`, input);
      await onDone();
      return true;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'saveFailed'));
      return false;
    } finally {
      setPendingKey(null);
    }
  };

  return { log, pendingKey, error };
};
