import { UserMinus, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { TeamNews as TeamNewsItem } from '@/features/team/types/team.types';
import { useDateText } from '@/shared/hooks/use-date-text';
import { cn } from '@/shared/lib/utils';

type TeamNewsProps = {
  news: TeamNewsItem[];
};

// "{name} joined the team" / "{name} left the team" — the team's notifications
export const TeamNews = ({ news }: TeamNewsProps) => {
  const t = useTranslations('team.news');
  const dateText = useDateText();
  if (news.length === 0) return null;

  return (
    <section aria-label={t('label')} className="animate-rise animate-rise-1">
      <ul className="flex flex-col gap-2">
        {news.map((item) => {
          const joined = item.kind === 'joined';
          const Icon = joined ? UserPlus : UserMinus;
          return (
            <li key={item.id} role="status" className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-sm">
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full',
                  joined ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                )}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold">{t(item.kind, { name: item.name })}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{dateText.dayMonth(new Date(item.at))}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
