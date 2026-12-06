'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { CreatePlanSchema, CreatePlanType } from '@/features/team/validations/plan.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { MAX_PLAN_FIELD_LENGTH, MAX_PLAN_NOTE_LENGTH, PlanFieldName, PlanPrompt, PlanPromptId } from '@/shared/const/plan.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

type PlanFormProps = {
  challengeKey: string;
  // only workout / social / read have plans (see allowsNotes)
  prompt: PlanPrompt;
  busy: boolean;
  onSubmit: (input: CreatePlanType) => Promise<boolean>;
};

const emptyValues = (challengeKey: string): CreatePlanType => ({
  challengeKey,
  place: '',
  when: '',
  activity: '',
  book: '',
  author: '',
  note: '',
});

// message base for a field: the note is shared by every prompt
const fieldPath = (id: PlanPromptId, name: PlanFieldName) => (name === 'note' ? 'team.planPrompts.note' : `team.planPrompts.${id}.${name}`);

export const PlanForm = ({ challengeKey, prompt, busy, onSubmit }: PlanFormProps) => {
  const t = useTranslations();
  const zodErrors = useZodErrors();
  const form = useForm<CreatePlanType>({ resolver: zodResolver(CreatePlanSchema, zodErrors), defaultValues: emptyValues(challengeKey) });

  useEffect(() => form.reset(emptyValues(challengeKey)), [challengeKey, form]);

  const submit = async (values: CreatePlanType) => {
    const missing = prompt.fields.filter((f) => f.required && !(values[f.name] ?? '').trim());
    if (missing.length > 0) {
      missing.forEach((f) => form.setError(f.name, { message: t('validation.fieldRequired', { field: t(`${fieldPath(prompt.id, f.name)}.label`) }) }));
      return;
    }
    if (await onSubmit(values)) form.reset(emptyValues(challengeKey));
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-3 rounded-2xl bg-muted/50 p-4">
        <p className="font-bold">{t(`team.planPrompts.${prompt.id}.question`)}</p>
        {prompt.fields.map((f) => (
          <FormField
            key={f.name}
            control={form.control}
            name={f.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">
                  {t(`${fieldPath(prompt.id, f.name)}.label`)}
                  {f.required && <span className="text-primary"> *</span>}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t(`${fieldPath(prompt.id, f.name)}.placeholder`)}
                    maxLength={f.name === 'note' ? MAX_PLAN_NOTE_LENGTH : MAX_PLAN_FIELD_LENGTH}
                    className="h-11 rounded-xl bg-card px-4"
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button type="submit" disabled={busy} className="h-11 w-full rounded-full font-semibold active:scale-95">
          {busy ? t('team.plan.posting') : t('team.plan.post')}
        </Button>
      </form>
    </Form>
  );
};
