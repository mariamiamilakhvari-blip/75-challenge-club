import { useTranslations } from 'next-intl';

import { WEEKDAY_KEYS } from '@/shared/const/locale.const';

/** Weekday labels in the current language, index 0 = Monday. */
export const useWeekdays = () => {
  const t = useTranslations('weekdays');

  return {
    short: WEEKDAY_KEYS.map((key) => t(`short.${key}`)),
    letters: WEEKDAY_KEYS.map((key) => t(`letters.${key}`)),
  };
};
