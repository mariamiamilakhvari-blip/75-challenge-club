'use client';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { InviteStep } from '@/features/team/types/team.types';
import { http } from '@/shared/lib/http';

/** Answers "Leave your current team and join {name}'s team?" and follows where it leads. */
export const useInviteConfirm = (onDone: () => void) => {
  const router = useRouter();
  const t = useTranslations('invite.switch');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answer = async (join: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const { next } = await http.post<InviteStep>('/invite/confirm', { join });
      onDone();
      if (next) router.push(next);
    } catch {
      setError(t('failed'));
    } finally {
      setBusy(false);
    }
  };

  return { answer, busy, error };
};
