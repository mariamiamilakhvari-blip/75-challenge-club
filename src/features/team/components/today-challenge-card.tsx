'use client';
import { ChevronRight, MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { MemberAvatar } from '@/features/team/components/member-avatar';
import { planHeadline } from '@/features/team/components/plan-card';
import { TeamGridRow, TeamMember } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useWeekdays } from '@/shared/hooks/use-weekdays';
import { cn } from '@/shared/lib/utils';
import { doneCount, LatestActivity } from '@/shared/utils/team-view';

type TodayChallengeCardProps = {
  row: TeamGridRow;
  todayIndex: number;
  members: TeamMember[];
  latest: LatestActivity | null;
  onOpen: (key: string) => void;
};

export const TodayChallengeCard = ({ row, todayIndex, members, latest, onOpen }: TodayChallengeCardProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const weekdays = useWeekdays();
  const cell = row.cells[todayIndex];
  const title = text.title(row.key, row.title);
  const done = doneCount(cell);
  const total = cell.members.length;
  const allDone = total > 0 && done === total;
  const needsVote = row.proposal !== null && row.proposal.myResponse === null;
  const memberById = new Map(members.map((m) => [m.id, m]));
  const nameOf = (id: string) => {
    const m = memberById.get(id);
    return m?.isMe ? t('common.you') : (m?.name ?? t('common.someone'));
  };

  const latestLine = (() => {
    if (!latest) return null;
    if (latest.kind === 'comment') {
      const c = latest.comment;
      return t('team.today.latest', { name: c.isMine ? t('common.you') : c.userName, text: t('common.quoted', { text: c.comment }) });
    }
    const p = latest.plan;
    const body = planHeadline(p, (author) => t('team.plan.byAuthor', { author })) || p.details.note;
    return body ? t('team.today.latest', { name: p.isMine ? t('common.you') : p.userName, text: body }) : null;
  })();

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(row.key)}
        aria-label={t('team.today.cardLabel', { title, done, total })}
        className="flex w-full flex-col gap-3 rounded-2xl bg-card p-4 text-left shadow-sm transition-transform active:scale-98"
      >
        <span className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent" aria-hidden>
            <ChallengeIcon challengeKey={row.key} />
          </span>
          <span className="min-w-0 flex-1 pt-0.5">
            <span className="flex items-start gap-1.5">
              <span className="line-clamp-2 font-semibold leading-snug">{title}</span>
              {needsVote && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label={t('team.grid.voteNeeded')} />}
            </span>
            {row.proposal && (
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {t('team.grid.together', {
                  days: row.proposal.days.map((d) => weekdays.short[d]).join(t('common.listSeparator')),
                  accepted: row.proposal.acceptedIds.length,
                  total: members.length,
                })}
              </span>
            )}
          </span>
          <ChevronRight className="mt-2.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        </span>
        <span className="flex items-center justify-between gap-3">
          <span className="flex flex-wrap gap-1">
            {cell.members.map((m) => (
              <MemberAvatar key={m.userId} name={nameOf(m.userId)} status={m.status} />
            ))}
          </span>
          <span className={cn('font-mono text-sm font-semibold', allDone ? 'text-primary-strong' : 'text-muted-foreground')}>
            {done}/{total}
          </span>
        </span>
        {latestLine && (
          <span className="flex items-center gap-2 border-t border-border/60 pt-3 text-sm text-muted-foreground">
            <MessageCircle className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{latestLine}</span>
          </span>
        )}
      </button>
    </li>
  );
};
