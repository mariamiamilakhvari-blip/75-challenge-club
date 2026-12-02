import { Flame, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { MilestoneDay } from '@/shared/const/celebration.const';
import { cn } from '@/shared/lib/utils';
import { milestoneIcon } from '@/shared/utils/celebration';

type MilestoneBadgeProps = {
  day: MilestoneDay;
};

/** Circle + Lucide icon (Flame, Trophy on Day 75) + "Day N" + short label. */
export const MilestoneBadge = ({ day }: MilestoneBadgeProps) => {
  const t = useTranslations('celebration');
  const trophy = milestoneIcon(day) === 'trophy';
  const Icon = trophy ? Trophy : Flame;

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <span
        className={cn(
          'flex size-40 items-center justify-center rounded-full ring-8 animate-pop',
          trophy ? 'bg-success text-success-foreground ring-success/20' : 'bg-primary text-primary-foreground ring-primary/20'
        )}
      >
        <Icon className="size-20" />
      </span>
      <div className="space-y-2 animate-rise animate-rise-2">
        <p className={cn('font-mono text-lg font-bold uppercase tracking-wide', trophy ? 'text-success-strong' : 'text-primary')}>
          {t('day', { day })}
        </p>
        <h2 id="milestone-title" className="text-4xl font-extrabold text-foreground">
          {t(`milestones.day${day}`)}
        </h2>
      </div>
    </div>
  );
};
