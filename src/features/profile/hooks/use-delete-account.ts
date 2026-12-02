'use client';
import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useAuthStore } from '@/features/auth/hooks/useAuthStore';
import { http } from '@/shared/lib/http';

// API error code → message key (profile.*)
const ERROR_KEYS: Record<string, string> = {
  ACTIVE_SUBSCRIPTION: 'deleteActiveSubscription',
  PHOTOS_NOT_CONFIGURED: 'deletePhotosUnavailable',
};

export const useDeleteAccount = () => {
  const t = useTranslations('profile');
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
      setError(t(ERROR_KEYS[code] ?? 'deleteFailed'));
      setBusy(false);
    }
  };

  return { deleteAccount, busy, error };
};
