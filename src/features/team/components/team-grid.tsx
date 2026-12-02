import { useTranslations } from 'next-intl';

import { DayCircle } from '@/features/team/components/day-circle';
import { TeamGridRow, TeamMember } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useWeekdays } from '@/shared/hooks/use-weekdays';
import { cn } from '@/shared/lib/utils';
import { daySummary, doneCount } from '@/shared/utils/team-view';

type TeamGridProps = {
  rows: TeamGridRow[];
  members: TeamMember[];
  todayIndex: number;
  onOpenChallenge: (key: string) => void;
  onOpenCell: (key: string, dayIndex: number) => void;
};

export const TeamGrid = ({ rows, members, todayIndex, onOpenChallenge, onOpenCell }: TeamGridProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const weekdays = useWeekdays();
  const memberById = new Map(members.map((m) => [m.id, m]));

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-2xl bg-card shadow-sm">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{t('team.grid.caption')}</caption>
          <thead>
            <tr>
              <th scope="col" className="sr-only">{t('team.grid.challenge')}</th>
              {weekdays.letters.map((letter, d) => (
                <th
                  key={d}
                  scope="col"
                  abbr={weekdays.short[d]}
                  className={cn('w-9 pt-3 pb-1 text-center text-xs font-bold', d === todayIndex && 'bg-primary/5')}
                >
                  <span
                    className={cn(
                      'inline-flex size-6 items-center justify-center rounded-full',
                      d === todayIndex ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {letter}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const title = text.title(row.key, row.title);
              const needsVote = row.proposal !== null && row.proposal.myResponse === null;
              return (
                <tr key={row.key}>
                  <th scope="row" className="p-0 text-left align-middle font-normal">
                    <button
                      type="button"
                      onClick={() => onOpenChallenge(row.key)}
                      className="flex w-full items-center gap-2 py-2.5 pr-1 pl-3 text-left transition-colors hover:bg-muted/50 active:bg-muted"
                    >
                      <ChallengeIcon challengeKey={row.key} size="sm" />
                      <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-snug">{title}</span>
                      {needsVote && <span className="size-2 shrink-0 rounded-full bg-spark" aria-label={t('team.grid.voteNeeded')} />}
                    </button>
                  </th>
                  {row.cells.map((cell, d) => {
                    const summary = daySummary(cell);
                    const who = cell.members
                      .map((m) =>
                        t('team.grid.memberStatus', {
                          name: memberById.get(m.userId)?.name ?? t('common.someone'),
                          status: t(`team.grid.statusWords.${m.status}`),
                        })
                      )
                      .join(t('common.listSeparator'));
                    const label = t('team.grid.cellLabel', { title, day: weekdays.short[d], members: who || t('team.grid.nobody') });
                    return (
                      <td key={cell.date} className={cn('p-0 text-center align-middle', d === todayIndex && 'bg-primary/5')}>
                        {summary === 'off' ? (
                          <span className="sr-only">{label}</span>
                        ) : (
                          <button
                            type="button"
                            aria-label={t('team.grid.cellDone', { label, done: doneCount(cell), total: cell.members.length })}
                            onClick={() => onOpenCell(row.key, d)}
                            className="mx-auto flex size-9 items-center justify-center rounded-full transition-transform active:scale-90"
                          >
                            <DayCircle summary={summary} upcoming={d > todayIndex} />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><DayCircle summary="all" />{t('team.grid.legendAll')}</span>
        <span className="flex items-center gap-1.5"><DayCircle summary="some" />{t('team.grid.legendSome')}</span>
        <span className="flex items-center gap-1.5"><DayCircle summary="none" />{t('team.grid.legendNone')}</span>
      </p>
    </div>
  );
};
