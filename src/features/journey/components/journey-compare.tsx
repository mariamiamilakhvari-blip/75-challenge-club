import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { VisibilityBadge } from '@/features/journey/components/visibility-badge';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_FINISH_DAY } from '@/shared/const/journey.const';

type JourneyCompareProps = {
  start: JourneyPhoto;
  finish: JourneyPhoto;
};

/** Day 1 vs Day 75, side by side. Owner view only (private photos included). */
export const JourneyCompare = ({ start, finish }: JourneyCompareProps) => {
  const t = useTranslations('journey');

  return (
    <div className="grid grid-cols-2 gap-2">
      {[start, finish].map((photo) => (
        <figure key={photo.id} className="relative">
          <Image
            src={photo.url}
            alt={t('photoAlt', { kind: photo.kind, day: JOURNEY_FINISH_DAY })}
            width={320}
            height={320}
            unoptimized
            className="aspect-square w-full rounded-xl object-cover"
          />
          <VisibilityBadge visibility={photo.visibility} className="absolute right-1.5 top-1.5" />
          <figcaption className="mt-1 text-center font-mono text-xs font-semibold text-muted-foreground">
            {t('label', { kind: photo.kind, day: JOURNEY_FINISH_DAY })}
          </figcaption>
        </figure>
      ))}
    </div>
  );
};
