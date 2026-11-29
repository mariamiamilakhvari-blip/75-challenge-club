'use client';
import { useState } from 'react';

import { JourneyPhoto } from '@/features/journey/types/journey.types';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

const SHARE_TEXT = `I finished all ${CHALLENGE_LENGTH_DAYS} days of the challenge! 🏆`;

async function toFile(photo: JourneyPhoto, name: string): Promise<File> {
  const response = await fetch(photo.url);
  if (!response.ok) throw new Error('PHOTO_FETCH_FAILED');
  const blob = await response.blob();
  return new File([blob], name, { type: blob.type || 'image/jpeg' });
}

/** Shares the Day 75 card through the phone's share sheet; photos only when the user said so. */
export const useShareProgress = () => {
  const [message, setMessage] = useState<string | null>(null);

  const share = async (photos: JourneyPhoto[]) => {
    setMessage(null);
    const url = window.location.origin;
    try {
      const files = await Promise.all(photos.map((photo) => toFile(photo, `${photo.kind === 'start' ? 'day-1' : `day-${CHALLENGE_LENGTH_DAYS}`}.jpg`)));
      const data: ShareData = files.length > 0 ? { text: SHARE_TEXT, url, files } : { text: SHARE_TEXT, url };
      if (navigator.share && (!data.files || navigator.canShare?.(data))) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${url}`);
      setMessage(files.length > 0 ? 'Photos can’t be shared from this browser. Text copied instead.' : 'Copied to clipboard.');
    } catch (err) {
      // closing the share sheet is not an error
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setMessage('Could not share. Try again.');
    }
  };

  return { share, message };
};
