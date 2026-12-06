'use client';
import { Info } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { SubscribeWall } from '@/features/billing/components/subscribe-wall';
import { DiscoverEmpty } from '@/features/team/components/discover-empty';
import { SwipeDeck } from '@/features/team/components/swipe-deck';
import { useDiscoverDeck } from '@/features/team/hooks/use-discover-deck';
import { useSwipeActions } from '@/features/team/hooks/use-swipe-actions';
import { PageHeader } from '@/shared/components/layout/page-header';
import { Button } from '@/shared/components/ui/button';
import { INVITE_FULL_PARAM } from '@/shared/const/invite.const';

export const DiscoverScreen = () => {
  const t = useTranslations();
  const { current, next, loading, error, locked, advance, resetSkips, reload } = useDiscoverDeck();
  const { skip, join, pending, message } = useSwipeActions(advance);
  // came from an invite whose team was already 6/6
  const inviteFull = useSearchParams().get(INVITE_FULL_PARAM) === 'full';

  if (locked) return <SubscribeWall />;

  return (
    <>
      <PageHeader title={t('discover.title')} subtitle={t('discover.subtitle')} />
      {inviteFull && (
        <p role="status" className="mb-4 flex items-start gap-2 rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-primary-strong">
          <Info className="mt-px size-4 shrink-0" aria-hidden />
          {t('invite.teamFull')}
        </p>
      )}
      {message && (
        <p role="status" className="mb-4 rounded-xl bg-muted px-4 py-2 text-sm text-muted-foreground">
          {message}
        </p>
      )}
      {loading && <div className="h-96 animate-pulse rounded-2xl bg-muted" aria-label={t('discover.loadingLabel')} />}
      {!loading && error && (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" className="rounded-full" onClick={() => void reload()}>
            {t('common.tryAgain')}
          </Button>
        </div>
      )}
      {!loading && !error && !current && <DiscoverEmpty onReset={() => void resetSkips()} />}
      {!loading && !error && current && (
        <div className="animate-rise animate-rise-1">
          <SwipeDeck key={current.id} card={current} next={next} disabled={pending} onSkip={skip} onJoin={join} />
        </div>
      )}
    </>
  );
};
