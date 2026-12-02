import { cn } from '@/shared/lib/utils';
import { initials, progressPercent } from '@/shared/utils/team-view';

type ProgressAvatarProps = {
  name: string;
  done: number;
  total: number;
  highlight?: boolean;
};

// Avatar wrapped in a ring that fills with today's progress (green once complete).
export const ProgressAvatar = ({ name, done, total, highlight = false }: ProgressAvatarProps) => {
  const percent = progressPercent(done, total);
  const complete = total > 0 && done >= total;

  return (
    <span className="relative flex size-16 items-center justify-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="2.5" className="stroke-muted" />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap={percent > 0 ? 'round' : 'butt'}
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          className={cn('transition-all duration-700 motion-reduce:transition-none', complete ? 'stroke-success' : 'stroke-brand')}
        />
      </svg>
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-full text-base font-bold',
          highlight ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}
      >
        {initials(name)}
      </span>
    </span>
  );
};
