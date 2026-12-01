'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { TodayUpdater } from '@/features/checkin/hooks/use-today';
import { TodayItem } from '@/features/checkin/types/checkin.types';
import { http } from '@/shared/lib/http';

export const useUncheck = (update: TodayUpdater, reload: () => Promise<void>) => {
  const t = useTranslations('today');
  const [error, setError] = useState<string | null>(null);

  const uncheck = async (item: TodayItem) => {
    if (!item.checkInId) return;
    const id = item.checkInId;
    setError(null);
    update((view) => ({
      ...view,
      items: view.items.map((i) =>
        i.key === item.key
          ? {
            ...i,
            done: false,
            exception: false,
            checkInId: null,
            comment: '',
            ...(i.exception ? { exceptionsUsed: Math.max(0, (i.exceptionsUsed ?? 1) - 1) } : {}),
          }
          : i
      ),
    }));
    try {
      await http.delete(`/checkins/${id}`);
    } catch {
      setError(t('uncheckFailed'));
      await reload();
    }
  };

  return { uncheck, error };
};
