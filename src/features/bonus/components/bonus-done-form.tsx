'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { BonusCheckInSchema, BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { MAX_BONUS_COMMENT_LENGTH } from '@/shared/const/bonus-limits.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

type BonusDoneFormProps = {
  label: string;
  placeholder: string;
  busy: boolean;
  onSubmit: (input: BonusCheckInType) => Promise<boolean>;
};

export const BonusDoneForm = ({ label, placeholder, busy, onSubmit }: BonusDoneFormProps) => {
  const t = useTranslations('bonus');
  const tc = useTranslations('common');
  const zodErrors = useZodErrors();
  const form = useForm<BonusCheckInType>({ resolver: zodResolver(BonusCheckInSchema, zodErrors), defaultValues: { comment: '' } });

  const submit = async (values: BonusCheckInType) => {
    const input = { comment: values.comment?.trim() || undefined };
    if (await onSubmit(input)) form.reset({ comment: '' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-2">
        <FormField
          control={form.control}
          name="comment"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  aria-label={t('commentLabel')}
                  placeholder={placeholder}
                  maxLength={MAX_BONUS_COMMENT_LENGTH}
                  className="h-11 rounded-xl bg-card px-4"
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full text-base font-semibold active:scale-95">
          {busy ? tc('saving') : label}
        </Button>
      </form>
    </Form>
  );
};
