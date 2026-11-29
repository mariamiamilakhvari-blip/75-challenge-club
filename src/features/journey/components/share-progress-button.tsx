'use client';
import { Share2 } from 'lucide-react';
import { useState } from 'react';

import { useShareProgress } from '@/features/journey/hooks/use-share-progress';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';

type ShareProgressButtonProps = {
  photos: JourneyPhoto[];
};

/** Shares the finish card. When before/after photos exist, asks first whether to include them. */
export const ShareProgressButton = ({ photos }: ShareProgressButtonProps) => {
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
        Share my finish
      </Button>
      {message && <p className="text-center text-xs text-muted-foreground">{message}</p>}
      <ConfirmDialog
        open={asking}
        title="Include your photos?"
        description={`Add your Day 1 and Day 75 photos to what you share?${hasPrivate ? ' This includes photos you keep private.' : ''}`}
        confirmLabel="Include photos"
        cancelLabel="Without photos"
        onCancel={() => choose(false)}
        onConfirm={() => choose(true)}
        onDismiss={() => setAsking(false)}
      />
    </div>
  );
};
