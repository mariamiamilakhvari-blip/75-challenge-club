'use client';
import { signOut } from 'next-auth/react';
import { useState } from 'react';

import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { http } from '@/shared/lib/http';

const ERROR_MESSAGES: Record<string, string> = {
  ACTIVE_SUBSCRIPTION: 'Cancel your subscription first (Plans → Manage subscription), then delete your account.',
  PHOTOS_NOT_CONFIGURED: 'Your photos can’t be removed right now, so nothing was deleted. Try again later.',
};

export const useDeleteAccount = () => {
  const { setUser } = useAuthStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteAccount = async () => {
    setBusy(true);
    setError(null);
    try {
      await http.delete('/profile/me');
      setUser(null);
      await signOut({ callbackUrl: '/' });
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(ERROR_MESSAGES[code] ?? 'Could not delete your account. Try again.');
      setBusy(false);
    }
  };

  return { deleteAccount, busy, error };
};
