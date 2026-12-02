'use client';
import { useTranslations } from 'next-intl';

import { VisibilityIcon } from '@/features/journey/components/visibility-icon';
import { JOURNEY_VISIBILITIES, JourneyVisibility } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type VisibilityPickerProps = {
  value: JourneyVisibility;
  onChange: (value: JourneyVisibility) => void;
};

export const VisibilityPicker = ({ value, onChange }: VisibilityPickerProps) => {
  const t = useTranslations('journey.visibility');

  return (
    <div role="radiogroup" aria-label={t('pickerLabel')} className="space-y-2">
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
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <VisibilityIcon visibility={option} className="size-4 text-primary" />
              {t(`${option}.label`)}
            </span>
            <span className="text-xs text-muted-foreground">{t(`${option}.explanation`)}</span>
          </button>
        );
      })}
    </div>
  );
};
