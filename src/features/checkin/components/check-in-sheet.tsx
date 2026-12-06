'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { TodayItem } from '@/features/checkin/types/checkin.types';
import { CheckInCommentSchema, CheckInCommentType } from '@/features/checkin/validations/checkin.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/shared/components/ui/form';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';
import { Textarea } from '@/shared/components/ui/textarea';
import { MAX_COMMENT_LENGTH } from '@/shared/const/challenge.const';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useZodErrors } from '@/shared/hooks/use-zod-errors';

// only opened for workout / social / read (allowsNotes); other challenges check off with one tap
type CheckInSheetProps = {
  item: TodayItem | null;
  onClose: () => void;
  onSubmit: (challengeKey: string, comment?: string) => void;
};

export const CheckInSheet = ({ item, onClose, onSubmit }: CheckInSheetProps) => {
  const t = useTranslations('today.sheet');
  const text = useChallengeText();
  const zodErrors = useZodErrors();
  const form = useForm<CheckInCommentType>({
    resolver: zodResolver(CheckInCommentSchema, zodErrors),
    defaultValues: { comment: '' },
  });
  const comment = useWatch({ control: form.control, name: 'comment' });

  useEffect(() => {
    if (item) form.reset({ comment: '' });
  }, [item, form]);

  const submit = (values: CheckInCommentType) => {
    if (!item) return;
    onSubmit(item.key, values.comment);
    onClose();
  };

  const submitWithoutNote = () => {
    if (!item) return;
    onSubmit(item.key);
    onClose();
  };

  return (
    <Sheet open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-3xl pb-8">
        <SheetHeader>
          <SheetTitle className="text-xl font-extrabold">{item ? text.title(item.key, item.title) : ''}</SheetTitle>
          <SheetDescription>{t('description')}</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4 px-4">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      rows={3}
                      maxLength={MAX_COMMENT_LENGTH}
                      placeholder={item ? t(`placeholders.${item.key}`) : ''}
                      className="rounded-2xl"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex justify-between">
                    <FormMessage />
                    <span className="ml-auto font-mono text-xs text-muted-foreground">
                      {comment.length}/{MAX_COMMENT_LENGTH}
                    </span>
                  </div>
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="w-full rounded-full font-bold">
              {t('checkOff')}
            </Button>
            <Button type="button" variant="ghost" size="lg" className="w-full rounded-full" onClick={submitWithoutNote}>
              {t('checkOffNoNote')}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
};
