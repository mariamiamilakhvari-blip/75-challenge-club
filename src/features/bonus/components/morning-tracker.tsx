import { Check } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

type MorningTrackerProps = {
  tracker: boolean[];
  required: number;
};

export const MorningTracker = ({ tracker, required }: MorningTrackerProps) => {
  const done = tracker.filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span>Mornings</span>
        <span className="font-mono text-primary">
          {done}/{required}
        </span>
      </div>
      <ol className="grid grid-cols-7 gap-1.5" aria-label={`${done} of ${required} mornings done`}>
        {tracker.map((checked, i) => (
          <li
            key={i}
            className={cn(
              'flex aspect-square items-center justify-center rounded-full font-mono text-xs font-bold',
              checked ? 'bg-success text-white' : 'border-2 border-dashed border-primary/40 text-muted-foreground'
            )}
          >
            {checked ? <Check className="size-4" strokeWidth={3} aria-label={`Morning ${i + 1} done`} /> : i + 1}
          </li>
        ))}
      </ol>
    </div>
  );
};
