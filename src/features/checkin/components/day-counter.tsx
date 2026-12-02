import { Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BonusBadges } from '@/features/bonus/components/bonus-badges';
import { MyJournal } from '@/features/bonus/components/my-journal';
import { BonusBadge, BonusJournal } from '@/features/bonus/types/bonus.types';
import { TodayRing } from '@/features/checkin/components/today-ring';
import { JourneyCompare } from '@/features/journey/components/journey-compare';
import { ShareProgressButton } from '@/features/journey/components/share-progress-button';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Card } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

type DayCounterProps = {
  day: number;
  completed: boolean;
  badges?: BonusBadge[];
  // private Day 75 journal (only sent once the challenge is complete)
  journal?: BonusJournal | null;
  // the viewer's own before/after photos for this attempt (private included: Today is owner-only)
  startPhoto?: JourneyPhoto | null;
  finishPhoto?: JourneyPhoto | null;
  // today's check-offs, shown as a ring next to the counter
  todayDone?: number;
  todayTotal?: number;
};

export const DayCounter = ({
  day,
  completed,
  badges = [],
  journal = null,
  startPhoto = null,
  finishPhoto = null,
  todayDone = 0,
  todayTotal = 0,
}: DayCounterProps) => {
  const t = useTranslations();
  const percent = Math.round((day / CHALLENGE_LENGTH_DAYS) * 100);

  return (
    <Card className="gap-4 rounded-2xl border-0 bg-spark-soft px-6 py-6 shadow-none animate-rise animate-rise-1">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-spark-text">{t('common.day')}</p>
          <p className="font-mono text-7xl font-bold leading-none text-spark-strong">{day}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {todayTotal > 0 && <TodayRing done={todayDone} total={todayTotal} />}
          <p className="pb-1 text-sm text-muted-foreground">
            {t.rich('today.counterOf', {
              total: CHALLENGE_LENGTH_DAYS,
              b: (chunks) => <span className="font-mono font-semibold text-foreground">{chunks}</span>,
            })}
          </p>
        </div>
      </div>
      <Progress
        value={percent}
        aria-label={t('common.dayOfTotal', { day, total: CHALLENGE_LENGTH_DAYS })}
        className="h-3 bg-card"
        indicatorClassName="bg-spark"
      />
      {completed && (
        <div className="flex items-center gap-2 rounded-xl bg-success-soft px-4 py-3 text-sm font-bold text-success-strong">
          <Trophy className="size-4" />
          {t('today.complete')}
        </div>
      )}
      {completed && badges.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('today.bonusBadges')}</p>
          <BonusBadges badges={badges} />
        </div>
      )}
      {completed && startPhoto && finishPhoto && <JourneyCompare start={startPhoto} finish={finishPhoto} />}
      {completed && journal && <MyJournal journal={journal} />}
      {completed && <ShareProgressButton photos={[startPhoto, finishPhoto].filter((photo) => photo !== null)} journal={journal} />}
    </Card>
  );
};
