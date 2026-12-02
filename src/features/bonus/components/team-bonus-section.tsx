'use client';
import { CheckCircle2, Lock } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { BonusIcon } from '@/features/bonus/components/bonus-icon';
import { TeamBonus } from '@/features/bonus/types/bonus.types';
import { TeamMember } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';

type TeamBonusSectionProps = {
  bonuses: TeamBonus[];
  members: TeamMember[];
};

const STATUS_KEYS = { active: 'notYet', completed: 'done', missed: 'missed' } as const;

export const TeamBonusSection = ({ bonuses, members }: TeamBonusSectionProps) => {
  const t = useTranslations('bonus.team');
  const tc = useTranslations('common');
  const nameOf = (id: string) => {
    const member = members.find((m) => m.id === id);
    return member?.isMe ? tc('you') : (member?.name ?? tc('teammate'));
  };

  return (
    <section aria-labelledby="team-bonus-heading" className="flex flex-col gap-3 animate-rise animate-rise-2">
      <h2 id="team-bonus-heading" className="text-lg font-bold">
        {t('heading')}
      </h2>
      {bonuses.map((bonus) => (
        <div key={bonus.key} className="space-y-3 rounded-2xl border-2 border-brand bg-accent p-4">
          <p className="flex items-center gap-2 font-bold">
            <BonusIcon icon={bonus.icon} />
            {bonus.title}
          </p>
          <ul className="flex flex-col gap-2">
            {bonus.members.map((m) => (
              <li key={m.userId} className="rounded-xl bg-card p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{nameOf(m.userId)}</span>
                  {m.status === 'locked' ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock className="size-3.5" aria-hidden />
                      {t('locked')}
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
                        m.status === 'completed' ? 'bg-success-soft text-success-strong' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {m.status === 'completed' && <CheckCircle2 className="size-3.5" aria-hidden />}
                      {bonus.kind === 'streak' && m.status !== 'completed' ? `${m.progress}/${bonus.requiredCount}` : t(STATUS_KEYS[m.status])}
                    </span>
                  )}
                </div>
                {m.comment && <p className="mt-1 text-sm text-muted-foreground">{tc('quoted', { text: m.comment })}</p>}
                {m.photoUrl && (
                  <Image
                    src={m.photoUrl}
                    alt={t('photoAlt', { name: nameOf(m.userId) })}
                    width={240}
                    height={160}
                    unoptimized
                    className="mt-2 h-40 w-full rounded-lg object-cover"
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
};
