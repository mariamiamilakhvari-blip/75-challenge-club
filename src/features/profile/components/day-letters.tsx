import { useTranslations } from 'next-intl';

import { ALL_DAYS, MONTHLY_EXCEPTIONS_ALLOWED } from '@/shared/const/challenge.const';
import { useWeekdays } from '@/shared/hooks/use-weekdays';
import { challengeKind, exceptionNoun } from '@/shared/utils/challenge-rules';

type DayLettersProps = {
  challengeKey: string;
  days: number[];
};

const PILL = 'rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary-strong';

export const DayLetters = ({ challengeKey, days }: DayLettersProps) => {
  const t = useTranslations();
  const weekdays = useWeekdays();
  const kind = challengeKind(challengeKey);
  const everyDay = kind === 'daily' || kind === 'monthly' || days.length === ALL_DAYS.length;
  const sorted = [...days].sort((a, b) => a - b);

  return (
    <ul className="flex flex-wrap gap-1">
      {everyDay ? (
        <li className={PILL}>{t('common.everyDay')}</li>
      ) : (
        sorted.map((day) => (
          <li key={day} className={PILL}>
            {weekdays.short[day]}
          </li>
        ))
      )}
      {kind === 'monthly' && (
        <li className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
          {t('allowance.perMonth', { noun: exceptionNoun(challengeKey), count: MONTHLY_EXCEPTIONS_ALLOWED })}
        </li>
      )}
    </ul>
  );
};
