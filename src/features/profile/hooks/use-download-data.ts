'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { DataExport } from '@/features/profile/types/profile.types';
import { http } from '@/shared/lib/http';

const FILE_NAME = '75-challenge-club-my-data.json';

/** Profile → Settings → My data → Download my data (JSON file of the user's own data). */
export const useDownloadData = () => {
  const t = useTranslations('legal.myData');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = await http.get<DataExport>('/profile/export');
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = FILE_NAME;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(t('downloadFailed'));
    } finally {
      setBusy(false);
    }
  };

  return { download, busy, error };
};
