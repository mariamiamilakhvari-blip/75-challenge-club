'use client';
import { useCallback, useEffect, useState } from 'react';

import { JourneyPhoto, MyJourney } from '@/features/journey/types/journey.types';
import { JourneyVisibility } from '@/shared/const/journey.const';
import { http } from '@/shared/lib/http';

export const useMyJourney = () => {
  const [journey, setJourney] = useState<MyJourney | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = useCallback(
    () =>
      http.get<MyJourney>('/journey').then(
        (data) => ({ data, error: null }),
        (err: Error) => ({ data: null, error: err.message === 'NOT_PUBLISHED' ? null : 'Could not load your photos.' })
      ),
    []
  );

  const reload = useCallback(async () => {
    const result = await load();
    setJourney(result.data);
    setError(result.error);
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    void load().then((result) => {
      if (cancelled) return;
      setJourney(result.data);
      setError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  const run = async (id: string, action: () => Promise<unknown>) => {
    setPendingId(id);
    setError(null);
    try {
      await action();
      await reload();
    } catch {
      setError('Could not save. Try again.');
    } finally {
      setPendingId(null);
    }
  };

  const setVisibility = (photo: JourneyPhoto, visibility: JourneyVisibility) =>
    run(photo.id, () => http.patch<JourneyPhoto>(`/journey/photos/${photo.id}`, { visibility }));

  const remove = (photo: JourneyPhoto) => run(photo.id, () => http.delete(`/journey/photos/${photo.id}`));

  return { journey, error, pendingId, reload, setVisibility, remove };
};
