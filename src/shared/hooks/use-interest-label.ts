import { useTranslations } from 'next-intl';

import { INTERESTS } from '@/shared/const/interests.const';

/** Preset interests are stored in English (they are IDs); custom interests are shown as written. */
export const useInterestLabel = () => {
  const t = useTranslations('interests');
  return (interest: string): string => (INTERESTS.includes(interest) ? t(interest) : interest);
};
