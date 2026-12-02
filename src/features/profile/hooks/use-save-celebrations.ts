'use client';
import { useState } from 'react';

import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import { CelebrationsType } from '@/features/profile/validations/profile.validation';
import { http } from '@/shared/lib/http';

/** Saves Profile → Settings → Celebrations. Optimistic; rolls back when the save fails. */
export const useSaveCelebrations = () => {
  const { profile, setProfile } = useProfileStore();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = async (enabled: boolean) => {
    if (!profile) return;
    const previous = profile;
    setSaving(true);
    setFailed(false);
    setProfile({ ...profile, celebrations: enabled });
    try {
      await http.put<CelebrationsType>('/profile/celebrations', { enabled });
    } catch {
      setProfile(previous);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return { enabled: profile?.celebrations ?? true, save, saving, failed };
};
