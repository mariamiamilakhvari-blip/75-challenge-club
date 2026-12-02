import { Check, Hand } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { TeamComment } from '@/features/team/types/team.types';
import { Button } from '@/shared/components/ui/button';
import { addDays, utcDate } from '@/shared/utils/date';

type CheckInCommentCardProps = {
  comment: TeamComment;
  today: string;
  pending: boolean;
  onToggle: (id: string) => void;
};

export const CheckInCommentCard = ({ comment: c, today, pending, onToggle }: CheckInCommentCardProps) => {
  const t = useTranslations();
  const format = useFormatter();
  const dateLabel = (date: string): string => {
    if (date === today) return t('team.comment.today');
    if (date === addDays(today, -1)) return t('team.comment.yesterday');
    return format.dateTime(utcDate(date), { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
  };

  return (
    <li className="rounded-2xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{c.isMine ? t('common.you') : c.userName}</span>
        {` · ${t('team.comment.checkedIn')} · `}
        {dateLabel(c.date)}
      </p>
      <p className="mt-1.5 text-base">{t('common.quoted', { text: c.comment })}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!c.isMine && (
          <Button
            size="sm"
            variant={c.joinedByMe ? 'default' : 'outline'}
            className="rounded-full active:scale-95"
            aria-pressed={c.joinedByMe}
            disabled={pending}
            onClick={() => onToggle(c.id)}
          >
            {c.joinedByMe ? <Check aria-hidden /> : <Hand aria-hidden />}
            {c.joinedByMe ? t('common.imInDone') : t('common.imIn')}
          </Button>
        )}
        {c.joiners.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {t('common.joining', { names: c.joiners.map((j) => j.name).join(t('common.listSeparator')) })}
          </span>
        )}
      </div>
    </li>
  );
};
