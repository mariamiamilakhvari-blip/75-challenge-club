'use client';
import { JourneySlot } from '@/features/journey/components/journey-slot';
import { useMyJourney } from '@/features/journey/hooks/use-my-journey';
import { JourneyAttempt } from '@/features/journey/types/journey.types';
import { JOURNEY_FINISH_DAY, JOURNEY_START_LAST_DAY } from '@/shared/const/journey.const';
import { formatDate } from '@/shared/utils/format';

const attemptLabel = (attempt: JourneyAttempt) => `Attempt started ${formatDate(`${attempt.attemptStart}T12:00:00Z`)}`;

/** Profile → My journey: the current attempt's Day 1 / Day 75 photos plus earlier attempts. */
export const JourneySection = () => {
  const { journey, error, pendingId, reload, setVisibility, remove } = useMyJourney();
  if (!journey) return error ? <p className="text-sm text-destructive">{error}</p> : null;

  const slot = (attempt: JourneyAttempt, current: boolean) => (
    <div className="grid grid-cols-2 gap-3">
      {(['start', 'finish'] as const).map((kind) => (
        <JourneySlot
          key={kind}
          kind={kind}
          photo={attempt[kind]}
          canAdd={current && journey.canAdd[kind]}
          closedHint={
            !current ? 'No photo' : kind === 'start' ? `Could be added until Day ${JOURNEY_START_LAST_DAY}` : `Opens on Day ${JOURNEY_FINISH_DAY}`
          }
          busy={pendingId === attempt[kind]?.id}
          onUploaded={() => void reload()}
          onVisibility={(photo, visibility) => void setVisibility(photo, visibility)}
          onDelete={(photo) => void remove(photo)}
        />
      ))}
    </div>
  );

  return (
    <section aria-labelledby="my-journey" className="animate-rise animate-rise-2 space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h2 id="my-journey" className="text-lg font-bold text-foreground">My journey</h2>
        <p className="text-sm text-muted-foreground">Before & after photos. Private unless you make them public.</p>
      </div>
      {slot(journey.current, true)}
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      {journey.history.length > 0 && (
        <div className="space-y-3 border-t pt-3">
          <h3 className="text-sm font-semibold text-muted-foreground">Earlier attempts</h3>
          {journey.history.map((attempt) => (
            <div key={attempt.attemptStart} className="space-y-2">
              <p className="text-xs text-muted-foreground">{attemptLabel(attempt)}</p>
              {slot(attempt, false)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
