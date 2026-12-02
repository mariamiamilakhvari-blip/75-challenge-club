import { useTranslations } from 'next-intl';

import { BonusIcon } from '@/features/bonus/components/bonus-icon';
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
        <li key={badge.key} className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-xs font-semibold">
          <span className="flex size-8 items-center justify-center rounded-full bg-success-soft">
            <BonusIcon icon={badge.icon} className="text-success-strong" />
          </span>
          {badge.title}
        </li>
      ))}
    </ul>
  );
};
