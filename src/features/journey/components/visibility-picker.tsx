'use client';
import { JOURNEY_VISIBILITIES, JOURNEY_VISIBILITY_OPTIONS, JourneyVisibility } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type VisibilityPickerProps = {
  value: JourneyVisibility;
  onChange: (value: JourneyVisibility) => void;
};

export const VisibilityPicker = ({ value, onChange }: VisibilityPickerProps) => (
  <div role="radiogroup" aria-label="Who can see this photo" className="space-y-2">
    {JOURNEY_VISIBILITIES.map((option) => {
      const selected = value === option;
      return (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => onChange(option)}
          className={cn(
            'flex w-full flex-col gap-0.5 rounded-xl border px-4 py-3 text-left transition-colors active:scale-95',
            selected ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/50'
          )}
        >
          <span className="text-sm font-semibold text-foreground">{JOURNEY_VISIBILITY_OPTIONS[option].label}</span>
          <span className="text-xs text-muted-foreground">{JOURNEY_VISIBILITY_OPTIONS[option].explanation}</span>
        </button>
      );
    })}
  </div>
);
