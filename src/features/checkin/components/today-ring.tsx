import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';

type TodayRingProps = {
  done: number;
  total: number;
};

/** Today's progress ring in the day counter. Fills smoothly on each check-off; green when all are done. */
export const TodayRing = ({ done, total }: TodayRingProps) => {
  const t = useTranslations('celebration');
  const percent = total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100));
  const allDone = total > 0 && done >= total;

  return (
    <div role="img" aria-label={t('todayProgress', { done, total })} className="relative size-16 shrink-0">
      <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" className="stroke-primary/15" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          strokeWidth="4"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
          strokeLinecap={percent === 0 ? 'butt' : 'round'}
          className={cn(
            'transition-all duration-500 ease-out motion-reduce:transition-none',
            allDone ? 'stroke-success' : 'stroke-primary'
          )}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-foreground">
        {done}/{total}
      </span>
    </div>
  );
};
