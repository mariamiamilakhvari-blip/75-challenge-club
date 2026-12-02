import {
  BookOpen,
  Droplet,
  Dumbbell,
  GraduationCap,
  type LucideIcon,
  Moon,
  Salad,
  Smartphone,
  Target,
  Users,
  Wind,
  WineOff,
} from 'lucide-react';

import { ChallengeIconId } from '@/shared/const/challenge.const';
import { cn } from '@/shared/lib/utils';
import { challengeIconId } from '@/shared/utils/team-view';

const ICONS: Record<ChallengeIconId, LucideIcon> = {
  droplet: Droplet,
  'book-open': BookOpen,
  smartphone: Smartphone,
  wind: Wind,
  dumbbell: Dumbbell,
  moon: Moon,
  'graduation-cap': GraduationCap,
  users: Users,
  salad: Salad,
  'wine-off': WineOff,
  target: Target,
};

type ChallengeIconProps = {
  challengeKey: string;
  className?: string;
};

// one look everywhere: size-5, stroke 2, Monarch Orange by default
export const ChallengeIcon = ({ challengeKey, className }: ChallengeIconProps) => {
  const Icon = ICONS[challengeIconId(challengeKey)];
  return <Icon aria-hidden="true" strokeWidth={2} className={cn('size-5 shrink-0 text-brand', className)} />;
};
