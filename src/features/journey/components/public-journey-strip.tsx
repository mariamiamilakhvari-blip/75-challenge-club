import Image from 'next/image';

import { PublicJourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_PROMPTS } from '@/shared/const/journey.const';

type PublicJourneyStripProps = {
  name: string;
  photos: PublicJourneyPhoto[];
};

/** Someone else's public before/after photos. Private photos never reach this component. */
export const PublicJourneyStrip = ({ name, photos }: PublicJourneyStripProps) => {
  if (photos.length === 0) return null;
  return (
    <ul className="flex gap-2 overflow-x-auto" aria-label={`${name}'s journey photos`}>
      {photos.map((photo) => (
        <li key={photo.id} className="shrink-0 text-center">
          <Image
            src={photo.url}
            alt={`${name}, ${JOURNEY_PROMPTS[photo.kind].label}`}
            width={160}
            height={160}
            unoptimized
            className="size-20 rounded-xl object-cover"
          />
          <span className="font-mono text-xs text-muted-foreground">{JOURNEY_PROMPTS[photo.kind].label}</span>
        </li>
      ))}
    </ul>
  );
};
