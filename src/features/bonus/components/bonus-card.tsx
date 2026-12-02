'use client';
import { CheckCircle2, Mail, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { BonusDoneForm } from '@/features/bonus/components/bonus-done-form';
import { BonusGuide } from '@/features/bonus/components/bonus-guide';
import { BonusIcon } from '@/features/bonus/components/bonus-icon';
import { BonusJournalForm } from '@/features/bonus/components/bonus-journal-form';
import { MinutesLogger } from '@/features/bonus/components/minutes-logger';
import { MorningTracker } from '@/features/bonus/components/morning-tracker';
import { useBonusReveal } from '@/features/bonus/hooks/use-bonus-reveal';
import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusCheckInType, BonusJournalType, BonusMinutesType } from '@/features/bonus/validations/bonus.validation';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { addDays, utcDate } from '@/shared/utils/date';

type BonusCardProps = {
  bonus: UnlockedBonus;
  attemptId: string;
  today: string;
  busy: boolean;
  journalBusy: boolean;
  journalSaved: boolean;
  minutesBusy: boolean;
  onCheckIn: (key: string, input: BonusCheckInType) => Promise<boolean>;
  onSaveJournal: (key: string, input: BonusJournalType) => Promise<boolean>;
  onLogMinutes: (key: string, input: BonusMinutesType) => Promise<boolean>;
};

export const BonusCard = ({
  bonus,
  attemptId,
  today,
  busy,
  journalBusy,
  journalSaved,
  minutesBusy,
  onCheckIn,
  onSaveJournal,
  onLogMinutes,
}: BonusCardProps) => {
  const t = useTranslations('bonus');
  const tc = useTranslations('common');
  const format = useFormatter();
  const deadline = (() => {
    if (bonus.lastOpenDate === today) return t('lastDay');
    if (bonus.lastOpenDate === addDays(today, 1)) return t('untilTomorrow');
    return t('until', { date: format.dateTime(utcDate(bonus.lastOpenDate), { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }) });
  })();
  const fresh = useBonusReveal(attemptId, bonus.key);
  const completed = bonus.state === 'completed';
  const streak = bonus.kind === 'streak';

  return (
    <section
      aria-label={t('sectionLabel')}
      className={cn(
        'space-y-4 rounded-2xl border-2 p-5 shadow-sm',
        completed ? 'border-success bg-success/10' : 'border-primary bg-primary/10',
        fresh ? 'animate-pop' : 'animate-rise'
      )}
    >
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
        <BonusIcon />
        {fresh ? t('unlocked') : t('dayBonus', { day: bonus.unlockDay })}
      </p>
      <div className="flex gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card">
          <BonusIcon icon={bonus.icon} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold leading-tight">{bonus.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{bonus.description}</p>
        </div>
      </div>

      <BonusGuide bonus={bonus} />
      {streak && <MorningTracker tracker={bonus.tracker} required={bonus.requiredCount} />}
      {bonus.savedLetter && (
        <div className="space-y-1 rounded-xl bg-card p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <Mail className="size-3.5 text-primary" aria-hidden />
            {t('dayFifteenLetter')}
          </p>
          <p className="whitespace-pre-line text-sm">{bonus.savedLetter}</p>
        </div>
      )}
      {bonus.logsMinutes && (
        <MinutesLogger
          key={`${bonus.key}:${today}`}
          entries={bonus.minutes}
          today={bonus.minutesToday}
          total={bonus.minutesTotal}
          finalTotal={streak && completed}
          canLog={bonus.state !== 'missed'}
          busy={minutesBusy}
          onLog={(input) => onLogMinutes(bonus.key, input)}
        />
      )}
      {bonus.teamPlan && (
        <Button asChild variant="outline" className="h-10 w-full rounded-full font-semibold active:scale-95">
          <Link href="/team">
            <Users className="size-4" aria-hidden />
            {t('teamSession')}
          </Link>
        </Button>
      )}

      {completed ? (
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-bold text-success">
            <CheckCircle2 className="size-5" aria-hidden />
            {t('complete')}
          </p>
          {bonus.comment && <p className="text-sm">{tc('quoted', { text: bonus.comment })}</p>}
          {bonus.photoUrl && (
            <Image src={bonus.photoUrl} alt={t('yourPhoto')} width={160} height={160} unoptimized className="size-40 rounded-xl object-cover" />
          )}
          <BonusJournalForm bonus={bonus} busy={journalBusy} saved={journalSaved} onSave={(input) => onSaveJournal(bonus.key, input)} />
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-muted-foreground">{deadline}</p>
          {streak && bonus.checkedToday ? (
            <p className="flex items-center gap-2 text-sm font-semibold text-success">
              <CheckCircle2 className="size-4" aria-hidden />
              {t('morningChecked')}
            </p>
          ) : (
            <BonusDoneForm
              label={streak ? t('upAtFive') : t('markDone')}
              placeholder={streak ? t('placeholderStreak') : t('placeholderSingle')}
              busy={busy}
              onSubmit={(input) => onCheckIn(bonus.key, input)}
            />
          )}
        </>
      )}
    </section>
  );
};
