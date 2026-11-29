'use client';
import { useState } from 'react';

import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_PHOTO_MAX_BYTES, JOURNEY_PHOTO_MAX_DIMENSION, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';
import { http } from '@/shared/lib/http';
import { resizeImageToDataUrl } from '@/shared/utils/image';

const ACCEPTED = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ERROR_MESSAGES: Record<string, string> = {
  PHOTO_TOO_LARGE: 'That photo is larger than 5 MB. Try another one.',
  INVALID_IMAGE: 'Only JPEG, PNG or WEBP photos work.',
  PHOTO_WINDOW_CLOSED: 'This photo can no longer be added for this attempt.',
  PHOTOS_NOT_CONFIGURED: 'Photo uploads are not available right now.',
};

// base64 data URL → approximate byte size
const dataUrlBytes = (dataUrl: string) => Math.floor(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);

export const useJourneyUpload = (onUploaded: (photo: JourneyPhoto) => void) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (kind: JourneyKind, file: File, visibility: JourneyVisibility): Promise<boolean> => {
    setError(null);
    if (!ACCEPTED.has(file.type)) {
      setError(ERROR_MESSAGES.INVALID_IMAGE);
      return false;
    }
    setBusy(true);
    try {
      const photo = await resizeImageToDataUrl(file, JOURNEY_PHOTO_MAX_DIMENSION);
      if (dataUrlBytes(photo) > JOURNEY_PHOTO_MAX_BYTES) {
        setError(ERROR_MESSAGES.PHOTO_TOO_LARGE);
        return false;
      }
      onUploaded(await http.post<JourneyPhoto>('/journey/photos', { kind, visibility, photo }));
      return true;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(ERROR_MESSAGES[code] ?? 'Could not upload. Try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { upload, busy, error, clearError: () => setError(null) };
};
