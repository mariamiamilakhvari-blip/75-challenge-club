'use client';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { InviteStep } from '@/features/team/types/team.types';
import { http } from '@/shared/lib/http';

// API error code → message key (invite.landing.*)
const ERROR_KEYS: Record<string, string> = {
  INVALID_INVITE: 'invalidTitle',
};

/**
 * "Join" on the invite page: remembers the invite and goes to sign-up (or sign-in for an
 * existing account), onboarding or the team — or asks first when the user is in another team.
 */
export const useStartInvite = (code: string) => {
  const router = useRouter();
  const t = useTranslations('invite.landing');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmName, setConfirmName] = useState<string | null>(null);

  const start = async (account: 'new' | 'existing' = 'new') => {
    setPending(true);
    setError(null);
    try {
      const step = await http.post<InviteStep & { remember: boolean }>('/invite/accept', { code });
      if (step.confirmName) {
        setConfirmName(step.confirmName);
        setPending(false);
        return;
      }
      // not signed in: an existing account signs in, and the app settles the invite after
      const next = step.next === '/sign-up' && account === 'existing' ? '/sign-in' : step.next;
      if (next) router.push(next);
      else setPending(false);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'joinFailed'));
      setPending(false);
    }
  };

  return { start, pending, error, confirmName, closeConfirm: () => setConfirmName(null) };
};
