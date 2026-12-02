'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusJournalType } from '@/features/bonus/validations/bonus.validation';
import { http } from '@/shared/lib/http';

// API error code → message key (bonus.*)
const ERROR_KEYS: Record<string, string> = {
  NOT_COMPLETED: 'notCompleted',
  NOT_FOUND: 'closed',
};

/** Saves the private reflection (and letter / goal) of a completed bonus. */
export const useBonusJournal = (onDone: () => Promise<void> | void) => {
  const t = useTranslations('bonus');
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (key: string, input: BonusJournalType): Promise<boolean> => {
    setPendingKey(key);
    setSavedKey(null);
    setError(null);
    try {
      await http.put<UnlockedBonus>(`/bonuses/${key}/journal`, input);
      await onDone();
      setSavedKey(key);
      return true;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'saveFailed'));
      return false;
    } finally {
      setPendingKey(null);
    }
  };

  return { save, pendingKey, savedKey, error };
};
