'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

async function toFile(photo: JourneyPhoto, name: string): Promise<File> {
  const response = await fetch(photo.url);
  if (!response.ok) throw new Error('PHOTO_FETCH_FAILED');
  const blob = await response.blob();
  return new File([blob], name, { type: blob.type || 'image/jpeg' });
}

/** Shares the Day 75 card through the phone's share sheet; photos and journal only when the user said so. */
export const useShareProgress = () => {
  const t = useTranslations('journey.share');
  const [message, setMessage] = useState<string | null>(null);

  const share = async (photos: JourneyPhoto[], journalText = '') => {
    setMessage(null);
    const url = window.location.origin;
    const shareText = [t('text', { days: CHALLENGE_LENGTH_DAYS }), journalText].filter(Boolean).join('\n\n');
    try {
      const files = await Promise.all(photos.map((photo) => toFile(photo, `${photo.kind === 'start' ? 'day-1' : `day-${CHALLENGE_LENGTH_DAYS}`}.jpg`)));
      const data: ShareData = files.length > 0 ? { text: shareText, url, files } : { text: shareText, url };
      if (navigator.share && (!data.files || navigator.canShare?.(data))) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(`${shareText} ${url}`);
      setMessage(files.length > 0 ? t('noFiles') : t('copied'));
    } catch (err) {
      // closing the share sheet is not an error
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setMessage(t('failed'));
    }
  };

  return { share, message };
};
