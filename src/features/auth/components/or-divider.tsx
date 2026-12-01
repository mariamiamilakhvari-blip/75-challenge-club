import { useTranslations } from 'next-intl';

export const OrDivider = () => {
  const t = useTranslations('common');

  return (
    <div className="flex items-center gap-3" role="separator" aria-label={t('or')}>
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('or')}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
};
