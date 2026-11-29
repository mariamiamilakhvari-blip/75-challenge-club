'use client';
import { useState } from 'react';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { http } from '@/shared/lib/http';

const ERROR_MESSAGES: Record<string, string> = {
  ALREADY_DONE: 'Already checked off.',
  BONUS_MISSED: 'This bonus is closed.',
  NOT_FOUND: 'This bonus is closed.',
  PHOTO_TOO_LARGE: 'That photo is too large. Try another one.',
};

export const useBonusCheckIn = (onDone: () => Promise<void> | void) => {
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
      setError(ERROR_MESSAGES[code] ?? 'Could not save. Try again.');
      return false;
    } finally {
      setPendingKey(null);
    }
  };

  return { checkIn, pendingKey, error };
};
