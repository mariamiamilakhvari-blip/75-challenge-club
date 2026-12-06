import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { PublicJourneyStrip } from '@/features/journey/components/public-journey-strip';
import { DayPill } from '@/features/team/components/day-pill';
import { MatchBadge } from '@/features/team/components/match-badge';
import { SharedChallengeList } from '@/features/team/components/shared-challenge-list';
import { PersonCard } from '@/features/team/types/team.types';
import { Badge } from '@/shared/components/ui/badge';
import { useInterestLabel } from '@/shared/hooks/use-interest-label';

type ProfileCardProps = {
  card: PersonCard;
};

export const ProfileCard = ({ card }: ProfileCardProps) => {
  const t = useTranslations('discover.card');
  const interestLabel = useInterestLabel();

  return (
    <div className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-extrabold">
            {card.name}
            {card.age !== null && <span className="font-semibold text-muted-foreground">, {card.age}</span>}
          </h2>
          {card.city && (
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-4" aria-hidden />
              {card.city}
            </p>
          )}
        </div>
        <DayPill day={card.day} />
      </div>

      <MatchBadge label={card.label} />

      {card.interests.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={t('interests')}>
          {card.interests.map((interest) => (
            <li key={interest}>
              <Badge variant="secondary">{interestLabel(interest)}</Badge>
            </li>
          ))}
        </ul>
      )}

      <PublicJourneyStrip name={card.name} photos={card.journey} />

      <SharedChallengeList shared={card.shared} />
    </div>
  );
};
