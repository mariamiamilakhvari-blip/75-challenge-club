import { CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { TeamMember } from '@/features/team/types/team.types';
import { completedToday } from '@/shared/utils/celebration';

type DayCompleteNotesProps = {
  members: TeamMember[];
};

/** "{name}: Day N complete" for every teammate (and you) who finished all of today's challenges. */
export const DayCompleteNotes = ({ members }: DayCompleteNotesProps) => {
  const t = useTranslations();
  const done = completedToday(members);
  if (done.length === 0) return null;

  return (
    <section aria-label={t('celebration.teamDoneToday')} className="animate-rise animate-rise-1">
      <ul className="flex flex-col gap-2">
        {done.map((member) => (
          <li
            key={member.id}
            className="flex items-center gap-3 rounded-2xl border border-success/40 bg-success-soft px-4 py-3 text-sm font-semibold text-foreground"
          >
            <CircleCheck className="size-5 shrink-0 text-success-strong" aria-hidden />
            <span className="min-w-0 truncate">
              {t('celebration.teamDayComplete', { name: member.isMe ? t('common.you') : member.name, day: member.day })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
