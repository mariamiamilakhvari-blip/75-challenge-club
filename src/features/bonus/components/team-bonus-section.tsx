import { CheckCircle2, Lock } from 'lucide-react';
import Image from 'next/image';

import { TeamBonus } from '@/features/bonus/types/bonus.types';
import { TeamMember } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';

type TeamBonusSectionProps = {
  bonuses: TeamBonus[];
  members: TeamMember[];
};

const STATUS_TEXT = { active: 'Not yet', completed: 'Done', missed: 'Missed' } as const;

export const TeamBonusSection = ({ bonuses, members }: TeamBonusSectionProps) => {
  const nameOf = (id: string) => {
    const member = members.find((m) => m.id === id);
    return member?.isMe ? 'You' : (member?.name ?? 'Teammate');
  };

  return (
    <section aria-labelledby="team-bonus-heading" className="flex flex-col gap-3 animate-rise animate-rise-2">
      <h2 id="team-bonus-heading" className="text-lg font-bold">
        🎁 Bonus challenge
      </h2>
      {bonuses.map((bonus) => (
        <div key={bonus.key} className="space-y-3 rounded-2xl border-2 border-primary bg-primary/10 p-4">
          <p className="font-bold">
            <span aria-hidden>{bonus.emoji}</span> {bonus.title}
          </p>
          <ul className="flex flex-col gap-2">
            {bonus.members.map((m) => (
              <li key={m.userId} className="rounded-xl bg-card p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{nameOf(m.userId)}</span>
                  {m.status === 'locked' ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock className="size-3.5" aria-hidden />
                      Not unlocked yet
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
                        m.status === 'completed' ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {m.status === 'completed' && <CheckCircle2 className="size-3.5" aria-hidden />}
                      {bonus.kind === 'streak' && m.status !== 'completed' ? `${m.progress}/${bonus.requiredCount}` : STATUS_TEXT[m.status]}
                    </span>
                  )}
                </div>
                {m.comment && <p className="mt-1 text-sm text-muted-foreground">“{m.comment}”</p>}
                {m.photoUrl && (
                  <Image
                    src={m.photoUrl}
                    alt={`${nameOf(m.userId)}'s bonus photo`}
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
