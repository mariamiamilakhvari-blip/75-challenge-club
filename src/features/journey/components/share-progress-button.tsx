'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { BonusJournal } from '@/features/bonus/types/bonus.types';
import { useShareProgress } from '@/features/journey/hooks/use-share-progress';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { ShareOptionsSchema, ShareOptionsType } from '@/features/journey/validations/journey.validation';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/shared/components/ui/form';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

type ShareProgressButtonProps = {
  photos: JourneyPhoto[];
  journal?: BonusJournal | null;
};

const hasEntries = (journal: BonusJournal | null | undefined): journal is BonusJournal =>
  Boolean(journal && (journal.letter || journal.goal || journal.reflections.length > 0));

/** Shares the finish card. Photos and the journal are private by default: the user ticks what to add. */
export const ShareProgressButton = ({ photos, journal = null }: ShareProgressButtonProps) => {
  const t = useTranslations('journey');
  const tc = useTranslations('common');
  const [asking, setAsking] = useState(false);
  const { share, message } = useShareProgress();
  const hasPrivate = photos.some((photo) => photo.visibility === 'private');
  const canJournal = hasEntries(journal);
  const form = useForm<ShareOptionsType>({ resolver: zodResolver(ShareOptionsSchema), defaultValues: { photos: false, journal: false } });

  const journalText = (entries: BonusJournal) =>
    [
      t('diary.shareHeading'),
      entries.letter && t('diary.shareLetter', { text: entries.letter }),
      ...entries.reflections.map((r) => t('diary.shareReflection', { question: r.question, answer: r.answer })),
      entries.goal && t('diary.shareGoal', { text: entries.goal }),
    ]
      .filter(Boolean)
      .join('\n');

  const submit = (values: ShareOptionsType) => {
    setAsking(false);
    form.reset({ photos: false, journal: false });
    void share(values.photos ? photos : [], values.journal && canJournal ? journalText(journal) : '');
  };

  const options: { name: keyof ShareOptionsType; label: string; hint: string | null; show: boolean }[] = [
    {
      name: 'photos',
      label: t('share.includePhotos', { days: CHALLENGE_LENGTH_DAYS }),
      hint: hasPrivate ? t('share.includePhotosPrivate') : null,
      show: photos.length > 0,
    },
    { name: 'journal', label: t('share.includeJournal'), hint: null, show: canJournal },
  ];

  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        className="h-11 w-full rounded-full font-semibold active:scale-95"
        onClick={() => (photos.length > 0 || canJournal ? setAsking(true) : void share([], ''))}
      >
        <Share2 className="size-4" aria-hidden />
        {t('share.button')}
      </Button>
      {message && <p className="text-center text-xs text-muted-foreground">{message}</p>}
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t('share.optionsTitle')}</DialogTitle>
            <DialogDescription>{t('share.optionsDescription')}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
              {options
                .filter((option) => option.show)
                .map((option) => (
                  <FormField
                    key={option.name}
                    control={form.control}
                    name={option.name}
                    render={({ field }) => (
                      <FormItem className="flex items-start gap-3 space-y-0">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} className="mt-0.5" />
                        </FormControl>
                        <div className="space-y-0.5">
                          <FormLabel className="font-semibold">{option.label}</FormLabel>
                          {option.hint && <p className="text-xs text-muted-foreground">{option.hint}</p>}
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" className="rounded-full" onClick={() => setAsking(false)}>
                  {tc('cancel')}
                </Button>
                <Button type="submit" className="rounded-full">
                  {t('share.shareNow')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
