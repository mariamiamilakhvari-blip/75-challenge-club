'use client';
import { Settings } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useCheckout } from '@/features/billing/hooks/use-checkout';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';

export const ManageSubscriptionButton = () => {
  const t = useTranslations('billing');
  const { openPortal, error } = useCheckout();

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" onClick={() => void openPortal()} className="h-12 w-full rounded-full text-base font-semibold active:scale-95">
        <Settings aria-hidden />
        {t('manage')}
      </Button>
      <p className="text-center text-xs text-muted-foreground">{t('manageHint')}</p>
      {error && <ErrorNote>{error}</ErrorNote>}
    </div>
  );
};
