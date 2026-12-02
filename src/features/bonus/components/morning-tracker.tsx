import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';

type MorningTrackerProps = {
  tracker: boolean[];
  required: number;
};

export const MorningTracker = ({ tracker, required }: MorningTrackerProps) => {
  const t = useTranslations('bonus');
  const done = tracker.filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span>{t('mornings')}</span>
        <span className="font-mono text-primary-strong">
          {done}/{required}
        </span>
      </div>
      <ol className="grid grid-cols-7 gap-1.5" aria-label={t('morningsDone', { done, required })}>
        {tracker.map((checked, i) => (
          <li
            key={i}
            className={cn(
              'flex aspect-square items-center justify-center rounded-full font-mono text-xs font-bold',
              checked ? 'bg-success text-success-foreground' : 'border-2 border-dashed border-veil text-muted-foreground'
            )}
          >
            {checked ? <Check className="size-4" strokeWidth={3} aria-label={t('morningDone', { n: i + 1 })} /> : i + 1}
          </li>
        ))}
      </ol>
    </div>
  );
};
