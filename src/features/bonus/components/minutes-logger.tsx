'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Timer } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { BonusMinutesEntry } from '@/features/bonus/types/bonus.types';
import { BonusMinutesSchema, BonusMinutesType } from '@/features/bonus/validations/bonus.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { MAX_BONUS_MINUTES_PER_DAY } from '@/shared/const/bonus-limits.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';
import { utcDate } from '@/shared/utils/date';

type MinutesLoggerProps = {
  entries: BonusMinutesEntry[];
  today: number;
  total: number;
  // 5 AM bonus: the 7-morning total gets its own line once complete
  finalTotal: boolean;
  canLog: boolean;
  busy: boolean;
  onLog: (input: BonusMinutesType) => Promise<boolean>;
};

export const MinutesLogger = ({ entries, today, total, finalTotal, canLog, busy, onLog }: MinutesLoggerProps) => {
  const t = useTranslations('bonus');
  const tc = useTranslations('common');
  const format = useFormatter();
  const zodErrors = useZodErrors();
  const form = useForm<BonusMinutesType>({
    resolver: zodResolver(BonusMinutesSchema, zodErrors),
    defaultValues: today > 0 ? { minutes: today } : {},
  });

  return (
    <div className="space-y-2 rounded-xl bg-card p-3">
      <p className="flex items-center justify-between text-xs font-semibold">
        <span className="flex items-center gap-1.5">
          <Timer className="size-3.5 text-primary" aria-hidden />
          {t('minutesLabel')}
        </span>
        <span className="font-mono text-primary">{finalTotal ? t('minutesTotalFinal', { total }) : t('minutesTotal', { total })}</span>
      </p>
      {canLog && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => void onLog(values))} className="flex items-start gap-2">
            <FormField
              control={form.control}
              name="minutes"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_BONUS_MINUTES_PER_DAY}
                        aria-label={t('minutesLabel')}
                        className="h-10 rounded-full bg-background pr-12 pl-4 font-mono"
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        value={field.value ?? ''}
                        onChange={(e) => field.onChange(Number.isNaN(e.target.valueAsNumber) ? undefined : e.target.valueAsNumber)}
                      />
                      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-muted-foreground">{t('minutesUnit')}</span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" variant="outline" disabled={busy} className="h-10 rounded-full px-5 font-semibold active:scale-95">
              {busy ? tc('saving') : t('logMinutes')}
            </Button>
          </form>
        </Form>
      )}
      {entries.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {entries.map((e) => (
            <li key={e.date} className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
              {t('minutesDay', {
                date: format.dateTime(utcDate(e.date), { weekday: 'short', timeZone: 'UTC' }),
                minutes: e.minutes,
              })}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
