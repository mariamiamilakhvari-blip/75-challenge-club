import { JOURNEY_VISIBILITY_OPTIONS, JourneyVisibility } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type VisibilityBadgeProps = {
  visibility: JourneyVisibility;
  className?: string;
};

export const VisibilityBadge = ({ visibility, className }: VisibilityBadgeProps) => (
  <span className={cn('rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground shadow-sm', className)}>
    {JOURNEY_VISIBILITY_OPTIONS[visibility].badge}
  </span>
);
