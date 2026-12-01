import { useTranslations } from 'next-intl';

import { BonusBadge } from '@/features/bonus/types/bonus.types';
import { cn } from '@/shared/lib/utils';

type BonusBadgesProps = {
  badges: BonusBadge[];
  className?: string;
};

export const BonusBadges = ({ badges, className }: BonusBadgesProps) => {
  const t = useTranslations('bonus');
  if (badges.length === 0) return null;

  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label={t('badges')}>
      {badges.map((badge) => (
        <li key={badge.key} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-sm">
          <span aria-hidden>{badge.emoji}</span>
          {badge.title}
        </li>
      ))}
    </ul>
  );
};
