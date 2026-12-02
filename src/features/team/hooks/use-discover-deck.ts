'use client';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

import { DiscoverCard } from '@/features/team/types/team.types';
import { SUBSCRIPTION_REQUIRED } from '@/shared/const/billing.const';
import { ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { http } from '@/shared/lib/http';

export const useDiscoverDeck = () => {
  const router = useRouter();
  const t = useTranslations('discover');
  const [cards, setCards] = useState<DiscoverCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCards(await http.get<DiscoverCard[]>('/discover'));
      setLocked(false);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'UNKNOWN';
      if (code === 'NOT_PUBLISHED') {
        router.replace(ONBOARDING_ROUTE);
        return;
      }
      if (code === SUBSCRIPTION_REQUIRED) {
        setLocked(true);
        return;
      }
      setError(t('loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [router, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const advance = useCallback(() => setCards((prev) => prev.slice(1)), []);

  const resetSkips = useCallback(async () => {
    try {
      await http.post('/discover/reset');
      await load();
    } catch {
      setError(t('resetFailed'));
    }
  }, [load, t]);

  return { cards, current: cards[0] ?? null, next: cards[1] ?? null, loading, error, locked, advance, resetSkips, reload: load };
};
