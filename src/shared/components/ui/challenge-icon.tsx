import {
  BookOpen,
  Droplet,
  Dumbbell,
  GraduationCap,
  type LucideIcon,
  Moon,
  Salad,
  Smartphone,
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
};

type ChallengeIconProps = {
  challengeKey: string;
  // sm: chips, grid rows and sheet titles · md: lists and cards
  size?: 'sm' | 'md';
  className?: string;
};

const CIRCLE_SIZE = { sm: 'size-7', md: 'size-9' } as const;

// one look everywhere: orange icon (stroke 2) inside a light orange circle
export const ChallengeIcon = ({ challengeKey, size = 'md', className }: ChallengeIconProps) => {
  const iconId = challengeIconId(challengeKey);
  if (!iconId) return null;
  const Icon = ICONS[iconId];
  return (
    <span aria-hidden className={cn('flex shrink-0 items-center justify-center rounded-full bg-spark-soft', CIRCLE_SIZE[size], className)}>
      <Icon strokeWidth={2} className={cn('shrink-0 text-spark', size === 'sm' ? 'size-4' : 'size-5')} />
    </span>
  );
};
