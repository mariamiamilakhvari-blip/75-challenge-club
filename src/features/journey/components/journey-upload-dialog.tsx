'use client';
import { LockKeyhole } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { VisibilityPicker } from '@/features/journey/components/visibility-picker';
import { useJourneyUpload } from '@/features/journey/hooks/use-journey-upload';
import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { JOURNEY_FINISH_DAY, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';
import { LEGAL_ROUTES } from '@/shared/const/routes.const';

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
  const { prepare, upload, busy, preparing, error, clearError } = useJourneyUpload(onUploaded);
  // the converted JPEG of the picked file: what the preview shows is exactly what gets uploaded
  const [prepared, setPrepared] = useState<{ file: File; photo: string | null } | null>(null);
  const photo = prepared && prepared.file === file ? prepared.photo : null;

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    void prepare(file).then((result) => {
      if (!cancelled) setPrepared({ file, photo: result });
    });
    return () => {
      cancelled = true;
    };
  }, [file, prepare]);

  const close = () => {
    clearError();
    onClose();
  };

  const save = async () => {
    setConfirming(false);
    if (photo && (await upload(kind, photo, visibility))) close();
  };

  return (
    <>
      <Dialog open={file !== null && !confirming} onOpenChange={(open) => !open && !busy && close()}>
        <DialogContent className="max-h-screen overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t('photoAlt', kindValues)}</DialogTitle>
            <DialogDescription>{t('upload.description')}</DialogDescription>
          </DialogHeader>
          {photo && (
            <Image
              src={photo}
              alt={t('yourPhotoAlt', kindValues)}
              width={320}
              height={320}
              unoptimized
              className="mx-auto aspect-square w-48 rounded-2xl object-cover"
            />
          )}
          {preparing && <p className="text-center text-sm text-muted-foreground">{t('upload.preparing')}</p>}
          <VisibilityPicker value={visibility} onChange={setVisibility} />
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              {t('upload.privateNote')}{' '}
              <Link href={LEGAL_ROUTES.privacy} target="_blank" className="font-semibold text-primary underline-offset-2 hover:underline">
                {t('upload.privacyLink')}
              </Link>
            </span>
          </p>
          {error && <ErrorNote>{error}</ErrorNote>}
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1 rounded-full" disabled={busy} onClick={close}>
              {tc('cancel')}
            </Button>
            <Button
              className="h-12 flex-1 rounded-full text-base font-semibold active:scale-95"
              disabled={busy || !photo}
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
