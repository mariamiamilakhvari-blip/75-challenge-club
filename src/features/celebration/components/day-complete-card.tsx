'use client';
import { CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { COMPLETE_CARD_MS, CompleteLineKey } from '@/shared/const/celebration.const';
import { cn } from '@/shared/lib/utils';

type DayCompleteCardProps = {
  day: number;
  line: CompleteLineKey;
  onClose: () => void;
};

/** Toast-like "Day N complete" card above the tab bar. Closes after 3 s or on tap; never blocks the page. */
export const DayCompleteCard = ({ day, line, onClose }: DayCompleteCardProps) => {
  const t = useTranslations('celebration');

  useEffect(() => {
    const timer = setTimeout(onClose, COMPLETE_CARD_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 mx-auto max-w-md px-4">
      <button
        type="button"
        onClick={onClose}
        aria-label={t('dismiss')}
        className={cn(
          'pointer-events-auto flex w-full items-center gap-4 rounded-2xl border border-success/40 bg-card px-4 py-4 text-left shadow-lg',
          'animate-toast-in active:scale-95'
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
          <CircleCheck className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-extrabold text-foreground">{t('dayComplete', { day })}</span>
          <span className="block text-sm text-muted-foreground">{t(`lines.${line}`)}</span>
        </span>
      </button>
    </div>
  );
};
