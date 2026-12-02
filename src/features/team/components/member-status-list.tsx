'use client';
import { useTranslations } from 'next-intl';

import { MemberAvatar } from '@/features/team/components/member-avatar';
import { CellStatus, TeamCellMember, TeamMember } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';

type MemberStatusListProps = {
  entries: TeamCellMember[];
  members: TeamMember[];
};

const STATUS_STYLES: Record<CellStatus, string> = {
  done: 'bg-success-soft text-success-strong',
  pending: 'bg-muted text-muted-foreground',
  missed: 'bg-destructive/10 text-destructive',
  upcoming: 'bg-muted text-muted-foreground',
};

/** Who did a challenge on one day, with their check-in comments. */
export const MemberStatusList = ({ entries, members }: MemberStatusListProps) => {
  const t = useTranslations();
  const memberById = new Map(members.map((m) => [m.id, m]));

  return (
    <ul className="flex flex-col gap-2">
      {entries.map((m) => {
        const member = memberById.get(m.userId);
        return (
          <li key={m.userId} className="flex items-start gap-3 rounded-2xl bg-muted/50 p-3">
            <MemberAvatar name={member?.name ?? '?'} status={m.status} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{member?.isMe ? t('common.you') : (member?.name ?? t('common.someone'))}</span>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold', STATUS_STYLES[m.status])}>
                  {t(`team.status.${m.status}`)}
                </span>
              </div>
              {m.comment && <p className="mt-1 text-sm text-muted-foreground">{t('common.quoted', { text: m.comment })}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
