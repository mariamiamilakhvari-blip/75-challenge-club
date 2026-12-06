import { useTranslations } from 'next-intl';

import { getPreset } from '@/shared/utils/challenge-rules';

/** Preset challenges are shown in the current language; the stored title is only a fallback for unknown keys. */
export const useChallengeText = () => {
  const t = useTranslations('challenges');

  return {
    title: (key: string, fallback: string): string => (getPreset(key) ? t(`${key}.title`) : fallback),
    hint: (key: string): string => (getPreset(key) ? t(`${key}.hint`) : ''),
  };
};
