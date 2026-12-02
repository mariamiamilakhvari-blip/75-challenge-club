'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { BonusJournalSchema, BonusJournalType } from '@/features/bonus/validations/bonus.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Textarea } from '@/shared/components/ui/textarea';
import { MAX_BONUS_GOAL_LENGTH, MAX_BONUS_LETTER_LENGTH, MAX_BONUS_REFLECTION_LENGTH } from '@/shared/const/bonus-limits.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

type BonusJournalFormProps = {
  bonus: Pick<UnlockedBonus, 'question' | 'journal' | 'journalFields'>;
  busy: boolean;
  saved: boolean;
  onSave: (input: BonusJournalType) => Promise<boolean>;
};

type FieldName = keyof BonusJournalType;

const LIMITS: Record<FieldName, number> = {
  reflection: MAX_BONUS_REFLECTION_LENGTH,
  letter: MAX_BONUS_LETTER_LENGTH,
  goal: MAX_BONUS_GOAL_LENGTH,
};

/** Private reflection answer, plus the Day 15 letter or the next-75-days goal where the bonus asks for one. */
export const BonusJournalForm = ({ bonus, busy, saved, onSave }: BonusJournalFormProps) => {
  const t = useTranslations('bonus');
  const tc = useTranslations('common');
  const zodErrors = useZodErrors();
  const fields: FieldName[] = ['reflection', ...bonus.journalFields];
  const form = useForm<BonusJournalType>({
    resolver: zodResolver(BonusJournalSchema, zodErrors),
    defaultValues: Object.fromEntries(fields.map((name) => [name, bonus.journal[name]])),
  });
  const labels: Record<FieldName, string> = { reflection: bonus.question, letter: t('letterLabel'), goal: t('goalLabel') };
  const placeholders: Record<FieldName, string> = {
    reflection: t('reflectionPlaceholder'),
    letter: t('letterPlaceholder'),
    goal: t('goalPlaceholder'),
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          if (await onSave(values)) form.reset(values);
        })}
        className="space-y-3 rounded-xl bg-card p-4">
        <p className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {t('reflectionLabel')}
          <span className="flex items-center gap-1 font-medium normal-case tracking-normal">
            <Lock className="size-3" aria-hidden />
            {t('privateHint')}
          </span>
        </p>
        {fields.map((name) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold leading-snug">{labels[name]}</FormLabel>
                <FormControl>
                  <Textarea
                    rows={name === 'letter' ? 5 : 3}
                    maxLength={LIMITS[name]}
                    placeholder={placeholders[name]}
                    className="rounded-xl bg-background"
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <div className="flex items-center gap-3">
          <Button type="submit" variant="outline" disabled={busy} className="h-10 rounded-full px-6 font-semibold active:scale-95">
            {busy ? tc('saving') : t('saveJournal')}
          </Button>
          {saved && !form.formState.isDirty && <span className="text-xs font-semibold text-primary-strong">{t('journalSaved')}</span>}
        </div>
      </form>
    </Form>
  );
};
