import Image from 'next/image';

import { VisibilityBadge } from '@/features/journey/components/visibility-badge';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_PROMPTS } from '@/shared/const/journey.const';

type JourneyCompareProps = {
  start: JourneyPhoto;
  finish: JourneyPhoto;
};

/** Day 1 vs Day 75, side by side. Owner view only (private photos included). */
export const JourneyCompare = ({ start, finish }: JourneyCompareProps) => (
  <div className="grid grid-cols-2 gap-2">
    {[start, finish].map((photo) => (
      <figure key={photo.id} className="relative">
        <Image
          src={photo.url}
          alt={`${JOURNEY_PROMPTS[photo.kind].label} photo`}
          width={320}
          height={320}
          unoptimized
          className="aspect-square w-full rounded-xl object-cover"
        />
        <VisibilityBadge visibility={photo.visibility} className="absolute right-1.5 top-1.5" />
        <figcaption className="mt-1 text-center font-mono text-xs font-semibold text-muted-foreground">
          {JOURNEY_PROMPTS[photo.kind].label}
        </figcaption>
      </figure>
    ))}
  </div>
);
