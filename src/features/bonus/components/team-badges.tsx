import { useTranslations } from 'next-intl';

import { BonusBadge } from '@/features/bonus/types/bonus.types';

type TeamBadgesProps = {
  badges: BonusBadge[];
};

/** Bonuses every member of the team completed. */
export const TeamBadges = ({ badges }: TeamBadgesProps) => {
  const t = useTranslations('bonus');

  return (
    <section aria-labelledby="team-badges-heading" className="flex flex-col gap-2 animate-rise animate-rise-1">
      <div>
        <h2 id="team-badges-heading" className="text-sm font-bold">🏅 {t('teamBadges')}</h2>
        <p className="text-xs text-muted-foreground">{t('teamBadgeHint')}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {badges.map((badge) => (
          <li key={badge.key} className="flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-semibold text-success">
            <span aria-hidden>{badge.emoji}</span>
            {badge.title}
          </li>
        ))}
      </ul>
    </section>
  );
};
