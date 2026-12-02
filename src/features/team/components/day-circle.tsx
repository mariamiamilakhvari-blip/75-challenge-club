import { cn } from '@/shared/lib/utils';
import { DaySummary } from '@/shared/utils/team-view';

type DayCircleProps = {
  summary: Exclude<DaySummary, 'off'>;
  upcoming?: boolean;
};

// filled = everyone done · half = some done · empty = nobody yet
export const DayCircle = ({ summary, upcoming = false }: DayCircleProps) => (
  <span
    aria-hidden
    className={cn(
      'block size-5 rounded-full border-2',
      summary === 'all' && 'border-success bg-success',
      summary === 'some' && 'border-success bg-linear-to-r from-success from-50% to-transparent to-50%',
      summary === 'none' && (upcoming ? 'border-muted-foreground/20' : 'border-muted-foreground/35')
    )}
  />
);
