'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

// API error code → message key (team.errors.*)
const ERROR_KEYS: Record<string, string> = {
  MISSING_FIELDS: 'missingFields',
  INVALID_DAYS: 'invalidDays',
  NOT_SHARED: 'notShared',
  NOT_YOUR_CHALLENGE: 'notYourChallenge',
  NOT_TEAMMATE: 'notTeammate',
};

/**
 * Runs one team-board mutation at a time, then reloads the board.
 * `pending` holds the key of the running action so only that button shows busy.
 */
export const useTeamAction = (onDone: () => Promise<void> | void) => {
  const t = useTranslations('team.errors');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (key: string, action: () => Promise<unknown>): Promise<boolean> => {
    setPending(key);
    setError(null);
    try {
      await action();
      await onDone();
      return true;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'generic'));
      return false;
    } finally {
      setPending(null);
    }
  };

  return { run, pending, error };
};
