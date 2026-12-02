'use client';
import { Loader2, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { MilestoneBadge } from '@/features/celebration/components/milestone-badge';
import { useMilestoneShare } from '@/features/celebration/hooks/use-milestone-share';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { MilestoneDay } from '@/shared/const/celebration.const';

type MilestoneScreenProps = {
  day: MilestoneDay;
  onClose: () => void;
};

/** Full-screen milestone (Day 7, 21, 30, 50, 75), shown once per attempt. Esc or Continue closes it. */
export const MilestoneScreen = ({ day, onClose }: MilestoneScreenProps) => {
  const t = useTranslations('celebration');
  const { share, sharing, error } = useMilestoneShare();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="milestone-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-6 pb-safe"
    >
      <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center">
        <MilestoneBadge day={day} />
      </div>
      <div className="w-full max-w-md space-y-3 pb-8 animate-rise animate-rise-3">
        {error && <ErrorNote className="justify-center">{error}</ErrorNote>}
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full rounded-full font-bold"
          disabled={sharing}
          onClick={() => void share(day)}
        >
          {sharing ? <Loader2 className="size-4 animate-spin" /> : <Share2 className="size-4" />}
          {t('share')}
        </Button>
        <Button type="button" size="lg" className="w-full rounded-full font-bold" autoFocus onClick={onClose}>
          {t('continue')}
        </Button>
      </div>
    </div>
  );
};
