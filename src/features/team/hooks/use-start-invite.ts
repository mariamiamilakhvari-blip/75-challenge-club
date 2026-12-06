'use client';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { http } from '@/shared/lib/http';

// API error code → message key (invite.landing.*)
const ERROR_KEYS: Record<string, string> = {
  INVALID_INVITE: 'invalidTitle',
};

/** "Join" on the invite page: remembers the invite and goes to sign-up, onboarding or the team. */
export const useStartInvite = (code: string) => {
  const router = useRouter();
  const t = useTranslations('invite.landing');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setPending(true);
    setError(null);
    try {
      const { next } = await http.post<{ remember: boolean; next: string }>('/invite/accept', { code });
      router.push(next);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'joinFailed'));
      setPending(false);
    }
  };

  return { start, pending, error };
};
