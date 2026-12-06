'use client';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';

import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { JOURNEY_PHOTO_MAX_BYTES, JOURNEY_PHOTO_MAX_DIMENSION, JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';
import { http } from '@/shared/lib/http';
import { dataUrlBytes, isHeicFile, looksLikeImage, resizeImageToDataUrl } from '@/shared/utils/image';

// API error code → message key (journey.errors.*); anything else (offline, timeout, 5xx) → uploadFailed
const ERROR_KEYS: Record<string, string> = {
  PHOTO_TOO_LARGE: 'tooLarge',
  INVALID_IMAGE: 'invalidImage',
  PHOTO_WINDOW_CLOSED: 'windowClosed',
  PHOTOS_NOT_CONFIGURED: 'notConfigured',
};

/**
 * Two steps: `prepare` converts the picked file in the browser (HEIC via Safari, any size → max 1280 px JPEG),
 * so the preview shows exactly what will be uploaded; `upload` sends it.
 */
export const useJourneyUpload = (onUploaded: (photo: JourneyPhoto) => void) => {
  const t = useTranslations('journey.errors');
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prepare = useCallback(
    async (file: File): Promise<string | null> => {
      setError(null);
      if (!looksLikeImage(file)) {
        setError(t('invalidImage'));
        return null;
      }
      setPreparing(true);
      try {
        const photo = await resizeImageToDataUrl(file, JOURNEY_PHOTO_MAX_DIMENSION, JOURNEY_PHOTO_MAX_BYTES);
        if (dataUrlBytes(photo) > JOURNEY_PHOTO_MAX_BYTES) {
          setError(t('tooLarge'));
          return null;
        }
        return photo;
      } catch {
        setError(t(isHeicFile(file) ? 'heicUnsupported' : 'invalidImage'));
        return null;
      } finally {
        setPreparing(false);
      }
    },
    [t]
  );

  const upload = async (kind: JourneyKind, photo: string, visibility: JourneyVisibility): Promise<boolean> => {
    setError(null);
    setBusy(true);
    try {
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

  return { prepare, upload, busy, preparing, error, clearError: () => setError(null) };
};
