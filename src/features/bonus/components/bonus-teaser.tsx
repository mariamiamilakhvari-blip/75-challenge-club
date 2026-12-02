import { useTranslations } from 'next-intl';

import { BonusIcon } from '@/features/bonus/components/bonus-icon';

type BonusTeaserProps = {
  days: number;
};

// Deliberately vague: never names or describes the upcoming bonus.
export const BonusTeaser = ({ days }: BonusTeaserProps) => {
  const t = useTranslations('bonus');

  return (
    <p className="flex items-center gap-2 rounded-2xl border border-dashed px-4 py-3 text-sm text-muted-foreground animate-rise">
      <BonusIcon className="text-spark-strong" />
      <span>{t.rich('teaser', { count: days, b: (chunks) => <span className="font-mono font-semibold text-foreground">{chunks}</span> })}</span>
    </p>
  );
};
