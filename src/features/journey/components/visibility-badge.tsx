import { useTranslations } from 'next-intl';

import { JourneyVisibility } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type VisibilityBadgeProps = {
  visibility: JourneyVisibility;
  className?: string;
};

export const VisibilityBadge = ({ visibility, className }: VisibilityBadgeProps) => {
  const t = useTranslations('journey.visibility');

  return (
    <span className={cn('rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground shadow-sm', className)}>
      {t(`${visibility}.badge`)}
    </span>
  );
};
