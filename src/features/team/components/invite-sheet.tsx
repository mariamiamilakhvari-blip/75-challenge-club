'use client';
import { Check, CircleCheck, Copy, Link2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useInviteLink } from '@/features/team/hooks/use-invite-link';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';
import { cn } from '@/shared/lib/utils';

type InviteSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const STEPS = ['copy', 'send', 'join'] as const;

// copy-link only: no share buttons, no system share menu
export const InviteSheet = ({ open, onOpenChange }: InviteSheetProps) => {
  const t = useTranslations('invite');
  const { link, loading, loadFailed, copied, copyFailed, copy, retry } = useInviteLink(open);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-screen max-w-md overflow-y-auto rounded-t-3xl pb-8">
        <SheetHeader>
          <SheetTitle className="pr-8 text-xl font-extrabold">{t('title')}</SheetTitle>
          <SheetDescription className="sr-only">{t('description')}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-4">
          <ol className="flex flex-col gap-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-spark-soft font-mono text-sm font-bold text-spark-text">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-sm font-medium text-foreground">{t(`steps.${step}`)}</span>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-accent p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Link2 className="size-4 shrink-0" aria-hidden />
              {t('linkLabel')}
            </p>
            {loading && <p className="h-10 animate-pulse rounded-xl bg-card" aria-label={t('loading')} />}
            {link && (
              <p className="select-all break-all rounded-xl bg-card px-3 py-2.5 font-mono text-sm text-foreground" data-testid="invite-url">
                {link.url}
              </p>
            )}
            {loadFailed && (
              <div className="flex flex-col gap-2">
                <ErrorNote>{t('loadFailed')}</ErrorNote>
                <Button variant="outline" className="rounded-full" onClick={() => void retry()}>
                  {t('retry')}
                </Button>
              </div>
            )}
            <Button
              size="lg"
              className={cn('h-14 w-full rounded-full text-base font-bold active:scale-95', copied && 'bg-success hover:bg-success')}
              disabled={!link}
              onClick={() => void copy()}
            >
              {copied ? <Check className="size-5 shrink-0" aria-hidden /> : <Copy className="size-5 shrink-0" aria-hidden />}
              {copied ? t('copied') : t('copy')}
            </Button>
          </div>

          {copied && (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-success-soft px-4 py-3 text-sm font-semibold text-success-strong">
              <CircleCheck className="mt-px size-4 shrink-0" aria-hidden />
              {t('copiedMessage')}
            </p>
          )}
          {copyFailed && <ErrorNote>{t('copyFailed')}</ErrorNote>}
        </div>
      </SheetContent>
    </Sheet>
  );
};
