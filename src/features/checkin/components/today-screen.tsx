'use client';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { SubscribeWall } from '@/features/billing/components/subscribe-wall';
import { TrialBanner } from '@/features/billing/components/trial-banner';
import { BonusCard } from '@/features/bonus/components/bonus-card';
import { BonusTeaser } from '@/features/bonus/components/bonus-teaser';
import { useBonusCheckIn } from '@/features/bonus/hooks/use-bonus-check-in';
import { useBonusJournal } from '@/features/bonus/hooks/use-bonus-journal';
import { useBonusMinutes } from '@/features/bonus/hooks/use-bonus-minutes';
import { CelebrationLayer } from '@/features/celebration/components/celebration-layer';
import { useCelebrate } from '@/features/celebration/hooks/use-celebrate';
import { DayCounter } from '@/features/checkin/components/day-counter';
import { TeammatesStrip } from '@/features/checkin/components/teammates-strip';
import { TodayHeader } from '@/features/checkin/components/today-header';
import { TodayList } from '@/features/checkin/components/today-list';
import { useCheckIn } from '@/features/checkin/hooks/use-check-in';
import { useToday } from '@/features/checkin/hooks/use-today';
import { useUncheck } from '@/features/checkin/hooks/use-uncheck';
import { JourneyPromptCard } from '@/features/journey/components/journey-prompt-card';
import { Button } from '@/shared/components/ui/button';
import { MilestoneDay } from '@/shared/const/celebration.const';
import { completesDay } from '@/shared/utils/celebration';

export const TodayScreen = () => {
  const t = useTranslations('common');
  const { view, loading, error, locked, reload, update } = useToday();
  const { checkIn, error: checkInError } = useCheckIn(update, reload);
  const { uncheck, error: uncheckError } = useUncheck(update, reload);
  const { checkIn: checkInBonus, pendingKey: bonusPending, error: bonusError } = useBonusCheckIn(reload);
  const journal = useBonusJournal(reload);
  const minutes = useBonusMinutes(reload);
  const { active: celebration, celebrate, close: closeCelebration } = useCelebrate();

  if (locked) return <SubscribeWall />;

  if (loading || (!view && !error)) {
    return (
      <div className="flex min-h-96 items-center justify-center text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (!view) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button className="rounded-full" onClick={() => void reload()}>
          {t('tryAgain')}
        </Button>
      </div>
    );
  }

  const actionError = checkInError ?? uncheckError ?? bonusError ?? journal.error ?? minutes.error;
  const items = view.items;
  const doneCount = items.filter((item) => item.done).length;

  const rememberMilestone = (day: MilestoneDay) =>
    update((current) => ({
      ...current,
      celebrations: { ...current.celebrations, milestonesSeen: [...current.celebrations.milestonesSeen, day] },
    }));

  const handleCheckIn = (key: string, comment?: string, exception?: boolean) => {
    // only the check-off that finishes the day celebrates (never on page load)
    if (completesDay(items, key)) celebrate(view.day, view.celebrations, rememberMilestone);
    void checkIn(key, comment, exception);
  };

  return (
    <div className="space-y-6">
      <TodayHeader date={view.date} />
      <TrialBanner />
      {view.bonus.open.map((bonus) => (
        <BonusCard
          key={bonus.key}
          bonus={bonus}
          attemptId={view.bonus.attemptId}
          today={view.date}
          busy={bonusPending === bonus.key}
          journalBusy={journal.pendingKey === bonus.key}
          journalSaved={journal.savedKey === bonus.key}
          minutesBusy={minutes.pendingKey === bonus.key}
          onCheckIn={checkInBonus}
          onSaveJournal={journal.save}
          onLogMinutes={minutes.log}
        />
      ))}
      {view.journey.prompt && (
        <JourneyPromptCard
          key={`${view.journey.attemptId}:${view.journey.prompt}`}
          kind={view.journey.prompt}
          attemptId={view.journey.attemptId}
          onUploaded={() => void reload()}
        />
      )}
      <DayCounter
        day={view.day}
        completed={view.completed}
        badges={view.bonus.badges}
        journal={view.bonus.journal}
        startPhoto={view.journey.start}
        finishPhoto={view.journey.finish}
        todayDone={doneCount}
        todayTotal={items.length}
      />
      {view.bonus.open.length === 0 && view.bonus.nextInDays !== null && <BonusTeaser days={view.bonus.nextInDays} />}
      {actionError && <p className="text-sm font-medium text-destructive">{actionError}</p>}
      <TodayList
        items={view.items}
        onCheckIn={handleCheckIn}
        onUncheck={(item) => void uncheck(item)}
      />
      <TeammatesStrip teammates={view.teammates} />
      <CelebrationLayer active={celebration} onClose={closeCelebration} />
    </div>
  );
};
