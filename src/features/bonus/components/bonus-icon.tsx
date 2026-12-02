import { Brain, Gift, type LucideIcon, MonitorOff, Sunrise, Trees, UtensilsCrossed } from 'lucide-react';

import { BonusIconId } from '@/shared/const/bonus-icons.const';
import { cn } from '@/shared/lib/utils';

const ICONS: Record<BonusIconId, LucideIcon> = {
  'monitor-off': MonitorOff,
  'utensils-crossed': UtensilsCrossed,
  sunrise: Sunrise,
  brain: Brain,
  trees: Trees,
};

type BonusIconProps = {
  // no icon (or an unknown one) = Gift, the "surprise" icon
  icon?: BonusIconId;
  className?: string;
};

// same look as ChallengeIcon: size-5, stroke 2, Monarch Orange by default
export const BonusIcon = ({ icon, className }: BonusIconProps) => {
  const Icon = (icon && ICONS[icon]) || Gift;
  return <Icon aria-hidden="true" strokeWidth={2} className={cn('size-5 shrink-0 text-brand', className)} />;
};
