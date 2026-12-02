'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { TodayUpdater } from '@/features/checkin/hooks/use-today';
import { TodayItem } from '@/features/checkin/types/checkin.types';
import { HAPTIC_TAP_MS } from '@/shared/const/celebration.const';
import { http } from '@/shared/lib/http';
import { vibrate } from '@/shared/utils/celebration';

type CreateCheckInResponse = { id: string };

function patchItem(key: string, patch: Partial<TodayItem>) {
  return (item: TodayItem) => (item.key === key ? { ...item, ...patch } : item);
}

export const useCheckIn = (update: TodayUpdater, reload: () => Promise<void>) => {
  const t = useTranslations('today');
  const [error, setError] = useState<string | null>(null);

  const checkIn = async (challengeKey: string, comment?: string, exception = false) => {
    const note = comment?.trim() ?? '';
    // light tap on phones that support it
    vibrate(HAPTIC_TAP_MS);
    setError(null);
    update((view) => ({
      ...view,
      items: view.items.map((item) =>
        item.key === challengeKey
          ? {
            ...item,
            done: true,
            comment: note,
            exception,
            ...(exception ? { exceptionsUsed: (item.exceptionsUsed ?? 0) + 1 } : {}),
          }
          : item
      ),
    }));
    try {
      const { id } = await http.post<CreateCheckInResponse>('/checkins', {
        challengeKey,
        ...(note ? { comment: note } : {}),
        ...(exception ? { exception: true } : {}),
      });
      update((view) => ({ ...view, items: view.items.map(patchItem(challengeKey, { checkInId: id })) }));
    } catch {
      setError(t('checkInFailed'));
      await reload();
    }
  };

  return { checkIn, error };
};
