'use client';
import { Camera } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { JourneyPhotoButton } from '@/features/journey/components/journey-photo-button';
import { useJourneySkip } from '@/features/journey/hooks/use-journey-skip';
import { Button } from '@/shared/components/ui/button';
import { JOURNEY_START_LAST_DAY, JourneyKind } from '@/shared/const/journey.const';

type JourneyPromptCardProps = {
  kind: JourneyKind;
  attemptId: string;
  onUploaded: () => void;
};

export const JourneyPromptCard = ({ kind, attemptId, onUploaded }: JourneyPromptCardProps) => {
  const t = useTranslations('journey');
  const { skipped, skip } = useJourneySkip(attemptId, kind);
  if (skipped) return null;

  return (
    <section aria-label={t('promptLabel')} className="animate-rise space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Camera className="size-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
          {t('promptTitle', { kind })}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('promptHint', { kind, lastDay: JOURNEY_START_LAST_DAY })}</p>
      </div>
      <div className="flex gap-2">
        <JourneyPhotoButton kind={kind} label={t('takeUpload')} className="h-11 flex-1" onUploaded={onUploaded} />
        <Button variant="ghost" className="h-11 rounded-full font-semibold" onClick={skip}>
          {t('skip')}
        </Button>
      </div>
    </section>
  );
};
