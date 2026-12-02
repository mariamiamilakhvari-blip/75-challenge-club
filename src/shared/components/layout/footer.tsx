import { useTranslations } from 'next-intl';

import { APP_NAME } from '@/shared/const/app.const';

export const Footer = () => {
  const t = useTranslations('footer');

  return (
    <footer className="mx-auto w-full max-w-md px-4 py-8">
      <p className="text-center text-xs text-muted-foreground">
        {APP_NAME} · {t('tagline')}
      </p>
    </footer>
  );
};
