import { Users } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { DayPill } from '@/features/team/components/day-pill';
import { MatchBadge } from '@/features/team/components/match-badge';
import { SharedChallengeList } from '@/features/team/components/shared-challenge-list';
import { TeamCard as TeamCardData } from '@/features/team/types/team.types';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';
import { initials } from '@/shared/utils/team-view';

type TeamCardProps = {
  card: TeamCardData;
};

export const TeamCard = ({ card }: TeamCardProps) => {
  const t = useTranslations();

  return (
    <div className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <Users className="size-6 shrink-0 text-primary" aria-hidden />
            {t('discover.card.team')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('team.members', { count: card.members.length, max: MAX_TEAM_SIZE })}</p>
        </div>
        <ul className="flex shrink-0 -space-x-2" aria-hidden>
          {card.members.map((m) => (
            <li
              key={m.id}
              className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary-strong ring-2 ring-card"
            >
              {initials(m.name)}
            </li>
          ))}
        </ul>
      </div>

      <MatchBadge label={card.label} />

      <SharedChallengeList shared={card.shared} />

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase text-muted-foreground">{t('discover.card.membersTitle')}</p>
        <ul className="flex flex-col divide-y rounded-xl border" aria-label={t('discover.card.membersTitle')}>
          {card.members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 px-3 py-2">
              <span className="truncate text-sm font-semibold">{m.name}</span>
              <DayPill day={m.day} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
