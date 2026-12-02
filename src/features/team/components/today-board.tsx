'use client';
import { useTranslations } from 'next-intl';

import { TodayChallengeCard } from '@/features/team/components/today-challenge-card';
import { TeamBoard } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { latestActivity, rowsOffDay, rowsOnDay } from '@/shared/utils/team-view';

type TodayBoardProps = {
  board: TeamBoard;
  onOpenChallenge: (key: string) => void;
};

export const TodayBoard = ({ board, onOpenChallenge }: TodayBoardProps) => {
  const t = useTranslations('team.today');
  const text = useChallengeText();
  const today = rowsOnDay(board.grid, board.todayIndex);
  const offToday = rowsOffDay(board.grid, board.todayIndex);

  return (
    <div className="flex flex-col gap-4">
      {today.length === 0 ? (
        <p className="rounded-2xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {today.map((row) => (
            <TodayChallengeCard
              key={row.key}
              row={row}
              todayIndex={board.todayIndex}
              members={board.members}
              latest={latestActivity(board.plans, board.comments, row.key)}
              onOpen={onOpenChallenge}
            />
          ))}
        </ul>
      )}
      {offToday.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-muted-foreground">{t('notToday')}</p>
          <ul className="flex flex-wrap gap-2">
            {offToday.map((row) => (
              <li key={row.key}>
                <button
                  type="button"
                  onClick={() => onOpenChallenge(row.key)}
                  className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium transition-transform active:scale-95"
                >
                  <ChallengeIcon challengeKey={row.key} className="size-4" />
                  {text.title(row.key, row.title)}
                  {row.proposal !== null && row.proposal.myResponse === null && <span className="size-2 rounded-full bg-primary" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
