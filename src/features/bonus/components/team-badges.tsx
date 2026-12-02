import { useTranslations } from 'next-intl';

import { BonusIcon } from '@/features/bonus/components/bonus-icon';
import { BonusBadge } from '@/features/bonus/types/bonus.types';

type TeamBadgesProps = {
  badges: BonusBadge[];
};

/** Bonuses every member of the team completed: a circle with the bonus icon and a short label. */
export const TeamBadges = ({ badges }: TeamBadgesProps) => {
  const t = useTranslations('bonus');

  return (
    <section aria-labelledby="team-badges-heading" className="flex flex-col gap-2 animate-rise animate-rise-1">
      <div>
        <h2 id="team-badges-heading" className="text-sm font-bold">
          {t('teamBadges')}
        </h2>
        <p className="text-xs text-muted-foreground">{t('teamBadgeHint')}</p>
      </div>
      <ul className="flex flex-wrap gap-4">
        {badges.map((badge) => (
          <li key={badge.key} className="flex w-20 flex-col items-center gap-1.5 text-center">
            <span className="flex size-12 items-center justify-center rounded-full border-2 border-success bg-success-soft">
              <BonusIcon icon={badge.icon} className="text-success-strong" />
            </span>
            <span className="text-xs font-semibold leading-tight">{badge.title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
