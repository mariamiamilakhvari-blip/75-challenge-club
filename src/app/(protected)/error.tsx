'use client';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/shared/components/ui/button';

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  const t = useTranslations('common');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-96 gap-4">
      <h2 className="text-2xl font-bold">{t('errorTitle')}</h2>
      <p className="text-muted-foreground">{t('errorUnexpected')}</p>
      <Button onClick={reset}>{t('tryAgain')}</Button>
    </div>
  );
}
