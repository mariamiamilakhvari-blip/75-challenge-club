'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_PHOTO_MAX_BYTES, JOURNEY_PHOTO_MAX_DIMENSION, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';
import { http } from '@/shared/lib/http';
import { resizeImageToDataUrl } from '@/shared/utils/image';

const ACCEPTED = new Set(['image/jpeg', 'image/png', 'image/webp']);

// API error code → message key (journey.errors.*)
const ERROR_KEYS: Record<string, string> = {
  PHOTO_TOO_LARGE: 'tooLarge',
  INVALID_IMAGE: 'invalidImage',
  PHOTO_WINDOW_CLOSED: 'windowClosed',
  PHOTOS_NOT_CONFIGURED: 'notConfigured',
};

// base64 data URL → approximate byte size
const dataUrlBytes = (dataUrl: string) => Math.floor(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);

export const useJourneyUpload = (onUploaded: (photo: JourneyPhoto) => void) => {
  const t = useTranslations('journey.errors');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (kind: JourneyKind, file: File, visibility: JourneyVisibility): Promise<boolean> => {
    setError(null);
    if (!ACCEPTED.has(file.type)) {
      setError(t('invalidImage'));
      return false;
    }
    setBusy(true);
    try {
      const photo = await resizeImageToDataUrl(file, JOURNEY_PHOTO_MAX_DIMENSION);
      if (dataUrlBytes(photo) > JOURNEY_PHOTO_MAX_BYTES) {
        setError(t('tooLarge'));
        return false;
      }
      onUploaded(await http.post<JourneyPhoto>('/journey/photos', { kind, visibility, photo }));
      return true;
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'uploadFailed'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { upload, busy, error, clearError: () => setError(null) };
};
