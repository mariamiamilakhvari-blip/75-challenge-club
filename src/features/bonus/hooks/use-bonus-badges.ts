'use client';
import { useEffect, useState } from 'react';

import { BonusBadge } from '@/features/bonus/types/bonus.types';
import { http } from '@/shared/lib/http';

export const useBonusBadges = () => {
  const [badges, setBadges] = useState<BonusBadge[]>([]);

  useEffect(() => {
    let cancelled = false;
    http
      .get<BonusBadge[]>('/bonuses/badges')
      .then((data) => !cancelled && setBadges(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return badges;
};
