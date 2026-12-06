import { useTranslations } from 'next-intl';

import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useWeekdays } from '@/shared/hooks/use-weekdays';
import { cn } from '@/shared/lib/utils';
import { SharedChallenge } from '@/shared/utils/match';

type SharedChallengeListProps = {
  shared: SharedChallenge[];
};

// what the viewer has in common: optional challenges, and scheduled ones with the shared weekdays lit
export const SharedChallengeList = ({ shared }: SharedChallengeListProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const weekdays = useWeekdays();

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase text-muted-foreground">{t('discover.card.sharedTitle')}</p>
      {shared.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('discover.card.nothingShared')}</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label={t('discover.card.sharedTitle')}>
          {shared.map((c) => (
            <li
              key={c.key}
              className={cn(
                'flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/5',
                'px-3 py-2 text-sm font-semibold text-foreground'
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <ChallengeIcon challengeKey={c.key} size="sm" />
                <span className="line-clamp-2">{text.title(c.key, c.key)}</span>
              </span>
              {c.days.length > 0 ? (
                <span className="flex shrink-0 gap-0.5 font-mono text-xs" aria-label={c.days.map((d) => weekdays.short[d]).join(', ')}>
                  {weekdays.letters.map((letter, d) => (
                    <span key={d} className={c.days.includes(d) ? 'font-bold text-primary-strong' : 'text-muted-foreground opacity-40'} aria-hidden>
                      {letter}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="shrink-0 text-xs font-medium text-muted-foreground">{t('common.everyDay')}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
