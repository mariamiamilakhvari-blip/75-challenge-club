import { useTranslations } from 'next-intl';

import { WEEKDAY_KEYS } from '@/shared/const/locale.const';
import { dateParts } from '@/shared/utils/date';

/**
 * Dates worded from messages/*.json → `dates`, never from the browser's Intl data
 * (Chrome ships no Georgian date names, which made ka dates show in English).
 * Pass a time zone for moments (timestamps); calendar dates (YYYY-MM-DD via utcDate) use UTC.
 */
export const useDateText = () => {
  const t = useTranslations('dates');
  const tw = useTranslations('weekdays');

  const words = (date: Date, timeZone?: string) => {
    const p = dateParts(date, timeZone);
    const key = WEEKDAY_KEYS[p.weekday] ?? WEEKDAY_KEYS[0];
    return {
      p,
      month: t(`months.m${p.month}`),
      weekday: tw(`short.${key}`),
      weekdayLong: t(`weekdaysLong.${key}`),
      time: `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`,
    };
  };

  return {
    /** "Dec 8" · "8 დეკ" */
    dayMonth: (date: Date, timeZone?: string) => {
      const w = words(date, timeZone);
      return t('dayMonth', { month: w.month, day: w.p.day });
    },
    /** "Dec 8, 2026" · "8 დეკ, 2026" */
    dayMonthYear: (date: Date, timeZone?: string) => {
      const w = words(date, timeZone);
      return t('dayMonthYear', { month: w.month, day: w.p.day, year: w.p.year });
    },
    /** "Wednesday, Dec 2" · "ოთხშაბათი, 2 დეკ" */
    weekdayDayMonth: (date: Date, timeZone?: string) => {
      const w = words(date, timeZone);
      return t('weekdayDayMonth', { weekday: w.weekdayLong, month: w.month, day: w.p.day });
    },
    /** "Tue 8" · "სამ 8" */
    weekdayDay: (date: Date, timeZone?: string) => {
      const w = words(date, timeZone);
      return t('weekdayDay', { weekday: w.weekday, day: w.p.day });
    },
    /** "Tue 09:30" · "სამ 09:30" */
    weekdayTime: (date: Date, timeZone?: string) => {
      const w = words(date, timeZone);
      return t('weekdayTime', { weekday: w.weekday, time: w.time });
    },
    /** month id for select messages such as bonus.until ("m0" = January) and the day of month */
    monthDay: (date: Date, timeZone?: string) => {
      const p = dateParts(date, timeZone);
      return { month: `m${p.month}`, day: p.day };
    },
  };
};
