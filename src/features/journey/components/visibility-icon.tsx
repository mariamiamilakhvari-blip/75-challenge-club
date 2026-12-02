import { Globe, Lock } from 'lucide-react';

import { JourneyVisibility } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type VisibilityIconProps = {
  visibility: JourneyVisibility;
  className?: string;
};

export const VisibilityIcon = ({ visibility, className }: VisibilityIconProps) => {
  const Icon = visibility === 'private' ? Lock : Globe;
  return <Icon aria-hidden="true" strokeWidth={2} className={cn('shrink-0', className)} />;
};
