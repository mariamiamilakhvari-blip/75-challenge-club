'use client';
import { Camera } from 'lucide-react';
import { useState } from 'react';

import { JourneyUploadDialog } from '@/features/journey/components/journey-upload-dialog';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { JOURNEY_ACCEPTED_TYPES, JourneyKind } from '@/shared/const/journey.const';
import { cn } from '@/shared/lib/utils';

type JourneyPhotoButtonProps = {
  kind: JourneyKind;
  label: string;
  variant?: 'default' | 'outline' | 'ghost';
  className?: string;
  onUploaded: (photo: JourneyPhoto) => void;
};

/** Opens the phone's camera / gallery chooser, then the preview + visibility dialog. */
export const JourneyPhotoButton = ({ kind, label, variant = 'default', className, onUploaded }: JourneyPhotoButtonProps) => {
  const [file, setFile] = useState<File | null>(null);

  return (
    <>
      <Button asChild variant={variant} className={cn('cursor-pointer rounded-full font-semibold active:scale-95', className)}>
        <label>
          <Camera className="size-4" aria-hidden />
          {label}
          <input
            type="file"
            accept={JOURNEY_ACCEPTED_TYPES}
            className="sr-only"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </label>
      </Button>
      <JourneyUploadDialog kind={kind} file={file} onClose={() => setFile(null)} onUploaded={onUploaded} />
    </>
  );
};
