import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { PublicJourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_FINISH_DAY } from '@/shared/const/journey.const';

type PublicJourneyStripProps = {
  name: string;
  photos: PublicJourneyPhoto[];
};

/** Someone else's public before/after photos. Private photos never reach this component. */
export const PublicJourneyStrip = ({ name, photos }: PublicJourneyStripProps) => {
  const t = useTranslations('journey');
  if (photos.length === 0) return null;
  const label = (photo: PublicJourneyPhoto) => t('label', { kind: photo.kind, day: JOURNEY_FINISH_DAY });
  return (
    <ul className="flex gap-2 overflow-x-auto" aria-label={t('public.stripLabel', { name })}>
      {photos.map((photo) => (
        <li key={photo.id} className="shrink-0 text-center">
          <Image
            src={photo.url}
            alt={t('public.photoAlt', { name, label: label(photo) })}
            width={160}
            height={160}
            unoptimized
            className="size-20 rounded-xl object-cover"
          />
          <span className="font-mono text-xs text-muted-foreground">{label(photo)}</span>
        </li>
      ))}
    </ul>
  );
};
