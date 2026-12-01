'use client';
import { Camera } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { MemberJourneySheet } from '@/features/team/components/member-journey-sheet';
import { TeamMember } from '@/features/team/types/team.types';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { cn } from '@/shared/lib/utils';

type TeamHeaderProps = {
  members: TeamMember[];
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export const TeamHeader = ({ members }: TeamHeaderProps) => {
  const t = useTranslations();
  const [viewing, setViewing] = useState<TeamMember | null>(null);

  return (
    <>
      <ul className="flex gap-4 overflow-x-auto pb-2 animate-rise animate-rise-1" aria-label={t('team.header.membersLabel')}>
        {members.map((m) => {
          const avatar = (
            <Avatar size="lg" className={cn('size-14 ring-2 ring-offset-2 ring-offset-background', m.isMe ? 'ring-primary' : 'ring-border')}>
              <AvatarFallback className="bg-primary/10 text-base font-bold text-primary">{initials(m.name)}</AvatarFallback>
            </Avatar>
          );
          return (
            <li key={m.id} className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center">
              {!m.isMe && m.journey.length > 0 ? (
                <button
                  type="button"
                  aria-label={t('team.header.seeJourney', { name: m.name })}
                  onClick={() => setViewing(m)}
                  className="relative rounded-full transition-transform active:scale-90"
                >
                  {avatar}
                  <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Camera className="size-3.5" aria-hidden />
                  </span>
                </button>
              ) : (
                avatar
              )}
              <span className="w-full truncate text-xs font-semibold">{m.isMe ? t('common.you') : m.name.split(' ')[0]}</span>
              <span
                className={cn(
                  'font-mono text-xs font-semibold',
                  m.todayTotal > 0 && m.todayDone === m.todayTotal ? 'text-success' : 'text-foreground'
                )}
              >
                {t('team.header.today', { done: m.todayDone, total: m.todayTotal })}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">{t('common.dayN', { day: m.day })}</span>
            </li>
          );
        })}
      </ul>
      <MemberJourneySheet member={viewing} onClose={() => setViewing(null)} />
    </>
  );
};
