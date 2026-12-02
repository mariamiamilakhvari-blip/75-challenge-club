'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { DayToggles } from '@/features/profile/components/day-toggles';
import { TeamGridRow, TeamMember } from '@/features/team/types/team.types';
import { ProposeDaysSchema, ProposeDaysType } from '@/features/team/validations/day-proposal.validation';
import { Button } from '@/shared/components/ui/button';
import { Form } from '@/shared/components/ui/form';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useWeekdays } from '@/shared/hooks/use-weekdays';

type SharedDaysPanelProps = {
  row: TeamGridRow;
  members: TeamMember[];
  pending: string | null;
  onPropose: (input: ProposeDaysType) => Promise<boolean>;
  onRespond: (proposalId: string, accept: boolean) => void;
};

export const SharedDaysPanel = ({ row, members, pending, onPropose, onRespond }: SharedDaysPanelProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const weekdays = useWeekdays();
  const list = (items: string[]) => items.join(t('common.listSeparator'));
  const required = row.requiredDays ?? 1;
  const form = useForm<ProposeDaysType>({ resolver: zodResolver(ProposeDaysSchema), defaultValues: { challengeKey: row.key, days: [] } });
  const days = useWatch({ control: form.control, name: 'days' }) ?? [];
  const proposal = row.proposal;

  useEffect(() => form.reset({ challengeKey: row.key, days: proposal?.days ?? [] }), [row.key, proposal, form]);

  const toggle = (day: number) => {
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b);
    form.setValue('days', next, { shouldDirty: true });
  };

  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? t('common.someone');
  const bold = (chunks: ReactNode) => <span className="font-semibold">{chunks}</span>;

  return (
    <div className="space-y-3 rounded-2xl bg-muted/50 p-4">
      <p className="flex items-center gap-2 font-bold">
        <CalendarCheck className="size-4 text-primary" aria-hidden />
        {t('team.sharedDays.title')}
      </p>

      {proposal && (
        <div className="space-y-2 rounded-xl bg-background p-3">
          <p className="text-sm">
            {proposal.isMine
              ? t.rich('team.sharedDays.proposedByMe', { days: list(proposal.days.map((d) => weekdays.short[d])), b: bold })
              : t.rich('team.sharedDays.proposed', { name: proposal.proposerName, days: list(proposal.days.map((d) => weekdays.short[d])), b: bold })}
          </p>
          <p className="text-xs text-muted-foreground">
            {t('team.sharedDays.in', { names: list(proposal.acceptedIds.map(nameOf)) || t('team.sharedDays.nobody') })}
            {proposal.declinedIds.length > 0 && ` · ${t('team.sharedDays.declined', { names: list(proposal.declinedIds.map(nameOf)) })}`}
          </p>
          {proposal.myResponse !== 'accepted' && (
            <div className="flex gap-2">
              <Button size="sm" className="flex-1 rounded-full active:scale-95" disabled={pending !== null} onClick={() => onRespond(proposal.id, true)}>
                {t('team.sharedDays.accept')}
              </Button>
              {proposal.myResponse !== 'declined' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 rounded-full active:scale-95"
                  disabled={pending !== null}
                  onClick={() => onRespond(proposal.id, false)}
                >
                  {t('team.sharedDays.decline')}
                </Button>
              )}
            </div>
          )}
          {proposal.myResponse === 'accepted' && <p className="text-xs font-semibold text-primary-strong">{t('team.sharedDays.following')}</p>}
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => void onPropose(values))} className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              {proposal ? t('team.sharedDays.suggestDifferent') : t('team.sharedDays.togetherOn', { title: text.title(row.key, row.title) })}
            </span>
            <span className={days.length === required ? 'text-muted-foreground' : 'text-primary'}>
              {t('team.sharedDays.pick', { required, picked: days.length })}
            </span>
          </div>
          <DayToggles days={days} max={required} onToggle={toggle} />
          <Button
            type="submit"
            variant="outline"
            disabled={days.length !== required || pending === 'propose'}
            className="h-10 w-full rounded-full font-semibold active:scale-95"
          >
            {pending === 'propose' ? t('team.sharedDays.sending') : t('team.sharedDays.propose')}
          </Button>
        </form>
      </Form>
    </div>
  );
};
