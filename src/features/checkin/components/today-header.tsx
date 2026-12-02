import { useFormatter, useTranslations } from 'next-intl';

import { PageHeader } from '@/shared/components/layout/page-header';
import { utcDate } from '@/shared/utils/date';

type TodayHeaderProps = {
  date: string;
};

export const TodayHeader = ({ date }: TodayHeaderProps) => {
  const t = useTranslations('today');
  const format = useFormatter();
  const subtitle = format.dateTime(utcDate(date), { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });

  return (
    <div className="space-y-1">
      <PageHeader title={t('title')} subtitle={subtitle} />
      <p className="-mt-4 mb-4 text-xs text-muted-foreground animate-rise">{t('rule')}</p>
    </div>
  );
};
