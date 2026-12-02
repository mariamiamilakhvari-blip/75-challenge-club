'use client';
import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useShareProgress } from '@/features/journey/hooks/use-share-progress';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

type ShareProgressButtonProps = {
  photos: JourneyPhoto[];
};

/** Shares the finish card. When before/after photos exist, asks first whether to include them. */
export const ShareProgressButton = ({ photos }: ShareProgressButtonProps) => {
  const t = useTranslations('journey.share');
  const [asking, setAsking] = useState(false);
  const { share, message } = useShareProgress();
  const hasPrivate = photos.some((photo) => photo.visibility === 'private');

  const choose = (include: boolean) => {
    setAsking(false);
    void share(include ? photos : []);
  };

  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        className="h-11 w-full rounded-full font-semibold active:scale-95"
        onClick={() => (photos.length > 0 ? setAsking(true) : void share([]))}
      >
        <Share2 className="size-4" aria-hidden />
        {t('button')}
      </Button>
      {message && <p className="text-center text-xs text-muted-foreground">{message}</p>}
      <ConfirmDialog
        open={asking}
        title={t('includeTitle')}
        description={t(hasPrivate ? 'includeDescriptionPrivate' : 'includeDescription', { days: CHALLENGE_LENGTH_DAYS })}
        confirmLabel={t('include')}
        cancelLabel={t('without')}
        onCancel={() => choose(false)}
        onConfirm={() => choose(true)}
        onDismiss={() => setAsking(false)}
      />
    </div>
  );
};
