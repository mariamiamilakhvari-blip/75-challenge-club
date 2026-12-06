import { useTranslations } from 'next-intl';

import { LegalLinks } from '@/shared/components/layout/legal-links';
import { APP_NAME } from '@/shared/const/app.const';

export const Footer = () => {
  const t = useTranslations('footer');

  return (
    <footer className="mx-auto w-full max-w-md space-y-2 px-4 py-8">
      <LegalLinks />
      <p className="text-center text-xs text-muted-foreground">
        {APP_NAME} · {t('tagline')}
      </p>
    </footer>
  );
};
