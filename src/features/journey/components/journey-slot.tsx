'use client';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { JourneyPhotoButton } from '@/features/journey/components/journey-photo-button';
import { VisibilityBadge } from '@/features/journey/components/visibility-badge';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { JOURNEY_PROMPTS, JOURNEY_PUBLIC_CONFIRM, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';

type JourneySlotProps = {
  kind: JourneyKind;
  photo: JourneyPhoto | null;
  // new / replacement uploads allowed right now (current attempt, inside the photo window)
  canAdd: boolean;
  closedHint: string;
  busy: boolean;
  onUploaded: () => void;
  onVisibility: (photo: JourneyPhoto, visibility: JourneyVisibility) => void;
  onDelete: (photo: JourneyPhoto) => void;
};

export const JourneySlot = ({ kind, photo, canAdd, closedHint, busy, onUploaded, onVisibility, onDelete }: JourneySlotProps) => {
  const [confirm, setConfirm] = useState<'public' | 'delete' | null>(null);
  const label = JOURNEY_PROMPTS[kind].label;

  if (!photo) {
    return (
      <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-2 text-center">
        <span className="font-mono text-xs font-semibold text-muted-foreground">{label}</span>
        {canAdd ? (
          <JourneyPhotoButton kind={kind} label="Add photo" variant="outline" className="h-9 px-3 text-xs" onUploaded={onUploaded} />
        ) : (
          <span className="text-xs text-muted-foreground">{closedHint}</span>
        )}
      </div>
    );
  }

  const isPublic = photo.visibility === 'public';
  return (
    <div className="space-y-1.5">
      <figure className="relative">
        <Image src={photo.url} alt={`${label} photo`} width={320} height={320} unoptimized className="aspect-square w-full rounded-xl object-cover" />
        <VisibilityBadge visibility={photo.visibility} className="absolute right-1.5 top-1.5" />
        <figcaption className="absolute bottom-1.5 left-1.5 rounded-full bg-background/90 px-2 py-0.5 font-mono text-xs font-semibold">
          {label}
        </figcaption>
      </figure>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          className="h-8 rounded-full px-2 text-xs"
          onClick={() => (isPublic ? onVisibility(photo, 'private') : setConfirm('public'))}
        >
          {isPublic ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
          {isPublic ? 'Make private' : 'Make public'}
        </Button>
        {canAdd && <JourneyPhotoButton kind={kind} label="Replace" variant="ghost" className="h-8 px-2 text-xs" onUploaded={onUploaded} />}
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          aria-label={`Delete ${label} photo`}
          className="h-8 rounded-full px-2 text-xs text-destructive"
          onClick={() => setConfirm('delete')}
        >
          <Trash2 className="size-3.5" aria-hidden />
        </Button>
      </div>
      <ConfirmDialog
        open={confirm === 'public'}
        title="Make this photo public?"
        description={JOURNEY_PUBLIC_CONFIRM}
        confirmLabel="Continue"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          onVisibility(photo, 'public');
        }}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title={`Delete your ${label} photo?`}
        description="It is removed for good, including from storage."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          onDelete(photo);
        }}
      />
    </div>
  );
};
