'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, X } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { BonusCheckInSchema, BonusCheckInType } from '@/features/bonus/validations/bonus.validation';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { BONUS_PHOTO_MAX_DIMENSION, MAX_BONUS_COMMENT_LENGTH } from '@/shared/const/bonus-limits.const';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';
import { cn } from '@/shared/lib/utils';
import { resizeImageToDataUrl } from '@/shared/utils/image';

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
  const photo = useWatch({ control: form.control, name: 'photo' });
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoTooBig = form.formState.errors.photo?.type === 'too_big';

  const pickPhoto = async (file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;
    try {
      form.setValue('photo', await resizeImageToDataUrl(file, BONUS_PHOTO_MAX_DIMENSION), { shouldValidate: true });
    } catch {
      setPhotoError(t('photoReadFailed'));
    }
  };

  const submit = async (values: BonusCheckInType) => {
    const input = { comment: values.comment?.trim() || undefined, photo: values.photo || undefined };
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
        {photo ? (
          <div className="relative w-fit">
            <Image src={photo} alt={t('selectedPhoto')} width={96} height={96} unoptimized className="size-24 rounded-xl object-cover" />
            <button
              type="button"
              aria-label={t('removePhoto')}
              onClick={() => form.setValue('photo', undefined)}
              className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-foreground text-background"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        ) : (
          <label
            className={cn(
              'flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed',
              'text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50'
            )}
          >
            <Camera className="size-4" aria-hidden />
            {t('addPhoto')}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => void pickPhoto(e.target.files?.[0])} />
          </label>
        )}
        {(photoError || form.formState.errors.photo) && (
          <ErrorNote>{photoError ?? (photoTooBig ? t('photoTooLarge') : t('photoReadFailed'))}</ErrorNote>
        )}
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full text-base font-semibold active:scale-95">
          {busy ? tc('saving') : label}
        </Button>
      </form>
    </Form>
  );
};
