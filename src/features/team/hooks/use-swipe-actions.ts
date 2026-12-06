'use client';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { DiscoverCard } from '@/features/team/types/team.types';
import { ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { http } from '@/shared/lib/http';

// API error code → message key (discover.*)
const JOIN_ERRORS: Record<string, string> = {
  TEAM_FULL: 'teamFull',
  NOT_FOUND: 'unavailable',
  BOTH_IN_TEAMS: 'bothInTeams',
};

export const useSwipeActions = (advance: () => void) => {
  const router = useRouter();
  const t = useTranslations('discover');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const skip = async (card: DiscoverCard) => {
    setMessage(null);
    advance();
    try {
      await http.post('/discover/skip', { kind: card.kind, id: card.id });
    } catch {
      setMessage(t('skipFailed'));
    }
  };

  const join = async (card: DiscoverCard) => {
    setMessage(null);
    setPending(true);
    try {
      // instant: no request to accept — the team exists as soon as this returns
      await http.post<{ teamId: string }>('/teams/join', { kind: card.kind, id: card.id });
      router.push('/team');
    } catch (err) {
      const code = err instanceof Error ? err.message : 'UNKNOWN';
      if (code === 'NOT_PUBLISHED') {
        router.replace(ONBOARDING_ROUTE);
        return;
      }
      setMessage(t(JOIN_ERRORS[code] ?? 'joinFailed'));
      advance();
      setPending(false);
    }
  };

  return { skip, join, pending, message };
};
