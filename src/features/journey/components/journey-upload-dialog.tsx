'use client';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import { VisibilityPicker } from '@/features/journey/components/visibility-picker';
import { useJourneyUpload } from '@/features/journey/hooks/use-journey-upload';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { JOURNEY_FINISH_DAY, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';

type JourneyUploadDialogProps = {
  kind: JourneyKind;
  file: File | null;
  onClose: () => void;
  onUploaded: (photo: JourneyPhoto) => void;
};

/** Preview + visibility choice (Private pre-selected) before the photo is uploaded. */
export const JourneyUploadDialog = ({ kind, file, onClose, onUploaded }: JourneyUploadDialogProps) => {
  const t = useTranslations('journey');
  const tc = useTranslations('common');
  const kindValues = { kind, day: JOURNEY_FINISH_DAY };
  const [visibility, setVisibility] = useState<JourneyVisibility>('private');
  const [confirming, setConfirming] = useState(false);
  const { upload, busy, error } = useJourneyUpload(onUploaded);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const save = async () => {
    setConfirming(false);
    if (file && (await upload(kind, file, visibility))) onClose();
  };

  return (
    <>
      <Dialog open={file !== null && !confirming} onOpenChange={(open) => !open && !busy && onClose()}>
        <DialogContent className="max-h-screen overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t('photoAlt', kindValues)}</DialogTitle>
            <DialogDescription>{t('upload.description')}</DialogDescription>
          </DialogHeader>
          {preview && (
            <Image
              src={preview}
              alt={t('yourPhotoAlt', kindValues)}
              width={320}
              height={320}
              unoptimized
              className="mx-auto aspect-square w-48 rounded-2xl object-cover"
            />
          )}
          <VisibilityPicker value={visibility} onChange={setVisibility} />
          {error && <ErrorNote>{error}</ErrorNote>}
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1 rounded-full" disabled={busy} onClick={onClose}>
              {tc('cancel')}
            </Button>
            <Button
              className="h-12 flex-1 rounded-full text-base font-semibold active:scale-95"
              disabled={busy}
              onClick={() => (visibility === 'public' ? setConfirming(true) : void save())}
            >
              {busy ? t('upload.uploading') : t('upload.save')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        title={t('makePublicTitle')}
        description={t('publicConfirm')}
        confirmLabel={tc('continue')}
        onCancel={() => setConfirming(false)}
        onConfirm={() => void save()}
      />
    </>
  );
};
