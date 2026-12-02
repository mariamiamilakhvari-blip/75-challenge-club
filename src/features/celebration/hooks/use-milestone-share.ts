'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { APP_NAME } from '@/shared/const/app.const';
import { MilestoneDay } from '@/shared/const/celebration.const';
import { storyImage } from '@/shared/lib/story-image';
import { milestoneIcon } from '@/shared/utils/celebration';

function siteLink(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function download(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Shares the milestone as an Instagram-story image (Web Share with files), else downloads the PNG. */
export const useMilestoneShare = () => {
  const t = useTranslations('celebration');
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const share = async (day: MilestoneDay) => {
    setSharing(true);
    setError(null);
    try {
      const blob = await storyImage.render({
        icon: milestoneIcon(day),
        label: t(`milestones.day${day}`),
        dayText: t('day', { day }),
        brand: APP_NAME,
        link: siteLink(),
        fontFamily: getComputedStyle(document.body).fontFamily,
      });
      if (!blob) throw new Error('NO_CANVAS');
      const file = new File([blob], `75-challenge-day-${day}.png`, { type: 'image/png' });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        download(file);
      }
    } catch (err) {
      // closing the share sheet is not an error
      if (!(err instanceof DOMException && err.name === 'AbortError')) setError(t('shareFailed'));
    } finally {
      setSharing(false);
    }
  };

  return { share, sharing, error };
};
