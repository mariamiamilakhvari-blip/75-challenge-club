'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { http } from '@/shared/lib/http';

// API error code → message key (bonus.*)
const ERROR_KEYS: Record<string, string> = {
  ALREADY_DONE: 'alreadyDone',
  BONUS_MISSED: 'closed',
  NOT_FOUND: 'closed',
  PHOTO_TOO_LARGE: 'photoTooLarge',
};

export const useBonusCheckIn = (onDone: () => Promise<void> | void) => {
  const t = useTranslations('bonus');
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkIn = async (key: string, input: BonusCheckInType): Promise<boolean> => {
    setPendingKey(key);
    setError(null);
    try {
      await http.post<UnlockedBonus>(`/bonuses/${key}/check-in`, input);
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

  return { checkIn, pendingKey, error };
};
