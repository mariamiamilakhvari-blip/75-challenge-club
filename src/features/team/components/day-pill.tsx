import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';

type DayPillProps = {
  day: number;
  className?: string;
};

// someone's own Day of the 75 (orange, like the Day counter)
export const DayPill = ({ day, className }: DayPillProps) => {
  const t = useTranslations('common');
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-full bg-spark-soft px-2.5 py-1 font-mono text-xs font-bold text-spark-text', className)}>
      {t('dayN', { day })}
    </span>
  );
};
