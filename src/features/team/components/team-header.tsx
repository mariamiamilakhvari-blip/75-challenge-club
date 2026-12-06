'use client';
import { Camera } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { ProgressAvatar } from '@/features/team/components/progress-avatar';
import { TeamMember } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';

type TeamHeaderProps = {
  members: TeamMember[];
  onSelect: (member: TeamMember) => void;
};

export const TeamHeader = ({ members, onSelect }: TeamHeaderProps) => {
  const t = useTranslations();

  return (
    <ul
      className={cn('-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 animate-rise animate-rise-1', members.length <= 4 && 'justify-center')}
      aria-label={t('team.header.membersLabel')}
    >
      {members.map((m) => {
        const name = m.isMe ? t('common.you') : m.name.split(' ')[0];
        const complete = m.todayTotal > 0 && m.todayDone >= m.todayTotal;
        return (
          <li key={m.id} className="w-20 shrink-0">
            <button
              type="button"
              aria-label={t('team.header.openDay', { name: m.isMe ? t('common.you') : m.name })}
              onClick={() => onSelect(m)}
              className="flex w-full flex-col items-center gap-1 rounded-2xl py-1 text-center transition-transform active:scale-95"
            >
              <span className="relative">
                <ProgressAvatar name={m.name} done={m.todayDone} total={m.todayTotal} highlight={m.isMe} />
                {!m.isMe && m.journey.length > 0 && (
                  <span className="absolute -right-0.5 bottom-0 flex size-5 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                    <Camera className="size-3" aria-hidden />
                  </span>
                )}
              </span>
              <span className="w-full truncate text-sm font-semibold">{name}</span>
              <span className="font-mono text-xs font-bold text-spark-text">{t('common.dayN', { day: m.day })}</span>
              <span className={cn('font-mono text-xs', complete ? 'font-semibold text-success-strong' : 'text-muted-foreground')}>
                {t('team.header.today', { done: m.todayDone, total: m.todayTotal })}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
