import { useTranslations } from 'next-intl';

type BonusTeaserProps = {
  days: number;
};

// Deliberately vague: never names or describes the upcoming bonus.
export const BonusTeaser = ({ days }: BonusTeaserProps) => {
  const t = useTranslations('bonus');

  return (
    <p className="flex items-center gap-2 rounded-2xl border border-dashed px-4 py-3 text-sm text-muted-foreground animate-rise">
      <span aria-hidden>🎁</span>
      <span>{t.rich('teaser', { count: days, b: (chunks) => <span className="font-mono font-semibold text-foreground">{chunks}</span> })}</span>
    </p>
  );
};
