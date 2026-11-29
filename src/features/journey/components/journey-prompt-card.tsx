'use client';
import { JourneyPhotoButton } from '@/features/journey/components/journey-photo-button';
import { useJourneySkip } from '@/features/journey/hooks/use-journey-skip';
import { Button } from '@/shared/components/ui/button';
import { JOURNEY_PROMPTS, JOURNEY_START_LAST_DAY, JourneyKind } from '@/shared/const/journey.const';

type JourneyPromptCardProps = {
  kind: JourneyKind;
  attemptId: string;
  onUploaded: () => void;
};

const HINTS: Record<JourneyKind, string> = {
  start: `Optional. Skipped it? Add it later from Profile → My journey until Day ${JOURNEY_START_LAST_DAY}.`,
  finish: 'Optional. It sits next to your Day 1 photo, and only you decide who sees it.',
};

export const JourneyPromptCard = ({ kind, attemptId, onUploaded }: JourneyPromptCardProps) => {
  const { skipped, skip } = useJourneySkip(attemptId, kind);
  if (skipped) return null;

  return (
    <section aria-label="Before and after photo" className="animate-rise space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-foreground">📸 {JOURNEY_PROMPTS[kind].title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{HINTS[kind]}</p>
      </div>
      <div className="flex gap-2">
        <JourneyPhotoButton kind={kind} label="Take / upload photo" className="h-11 flex-1" onUploaded={onUploaded} />
        <Button variant="ghost" className="h-11 rounded-full font-semibold" onClick={skip}>
          Skip
        </Button>
      </div>
    </section>
  );
};
