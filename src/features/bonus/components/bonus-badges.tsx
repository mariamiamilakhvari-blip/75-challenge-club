import { BonusBadge } from '@/features/bonus/types/bonus.types';
import { cn } from '@/shared/lib/utils';

type BonusBadgesProps = {
  badges: BonusBadge[];
  className?: string;
};

export const BonusBadges = ({ badges, className }: BonusBadgesProps) => {
  if (badges.length === 0) return null;

  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label="Bonus badges">
      {badges.map((badge) => (
        <li key={badge.key} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-sm">
          <span aria-hidden>{badge.emoji}</span>
          {badge.title}
        </li>
      ))}
    </ul>
  );
};
