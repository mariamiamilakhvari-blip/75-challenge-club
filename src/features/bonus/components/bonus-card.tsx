'use client';
import { CheckCircle2, Gift, Lightbulb } from 'lucide-react';
import Image from 'next/image';

import { BonusDoneForm } from '@/features/bonus/components/bonus-done-form';
import { MorningTracker } from '@/features/bonus/components/morning-tracker';
import { useBonusReveal } from '@/features/bonus/hooks/use-bonus-reveal';
import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { cn } from '@/shared/lib/utils';
import { addDays } from '@/shared/utils/date';

type BonusCardProps = {
  bonus: UnlockedBonus;
  attemptId: string;
  today: string;
  busy: boolean;
  onCheckIn: (key: string, input: BonusCheckInType) => Promise<boolean>;
};

function deadlineText(lastOpenDate: string, today: string): string {
  if (lastOpenDate === today) return 'Last day — finish by midnight';
  if (lastOpenDate === addDays(today, 1)) return 'Open until tomorrow, midnight';
  const label = new Date(`${lastOpenDate}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  return `Open until ${label}`;
}

export const BonusCard = ({ bonus, attemptId, today, busy, onCheckIn }: BonusCardProps) => {
  const fresh = useBonusReveal(attemptId, bonus.key);
  const completed = bonus.state === 'completed';
  const streak = bonus.kind === 'streak';

  return (
    <section
      aria-label="Bonus challenge"
      className={cn(
        'space-y-4 rounded-2xl border-2 p-5 shadow-sm',
        completed ? 'border-success bg-success/10' : 'border-primary bg-primary/10',
        fresh ? 'animate-pop' : 'animate-rise'
      )}
    >
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
        <Gift className="size-4" aria-hidden />
        {fresh ? 'Bonus challenge unlocked!' : `Day ${bonus.unlockDay} bonus`}
      </p>
      <div className="flex gap-3">
        <span className="text-4xl leading-none" aria-hidden>
          {bonus.emoji}
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold leading-tight">{bonus.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{bonus.description}</p>
        </div>
      </div>

      {streak && <MorningTracker tracker={bonus.tracker} required={bonus.requiredCount} />}
      {bonus.tip && (
        <p className="flex items-start gap-2 rounded-xl bg-card px-3 py-2 text-xs">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
          {bonus.tip}
        </p>
      )}

      {completed ? (
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-bold text-success">
            <CheckCircle2 className="size-5" aria-hidden />
            Bonus complete — badge earned!
          </p>
          {bonus.comment && <p className="text-sm">“{bonus.comment}”</p>}
          {bonus.photoUrl && (
            <Image src={bonus.photoUrl} alt="Your bonus photo" width={160} height={160} unoptimized className="size-40 rounded-xl object-cover" />
          )}
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-muted-foreground">{deadlineText(bonus.lastOpenDate, today)}</p>
          {streak && bonus.checkedToday ? (
            <p className="flex items-center gap-2 text-sm font-semibold text-success">
              <CheckCircle2 className="size-4" aria-hidden />
              Today&apos;s morning is checked off. See you tomorrow at 5:00!
            </p>
          ) : (
            <BonusDoneForm
              label={streak ? 'I was up at 5:00 AM today' : 'Mark as done'}
              placeholder={streak ? 'How did it go? (optional)' : 'Where / how did it go? (optional)'}
              busy={busy}
              onSubmit={(input) => onCheckIn(bonus.key, input)}
            />
          )}
        </>
      )}
    </section>
  );
};
