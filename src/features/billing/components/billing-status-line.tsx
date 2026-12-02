import { useTranslations } from 'next-intl';

import { BillingSummary } from '@/features/billing/types/billing.types';
import { useDateText } from '@/shared/hooks/use-date-text';
import { cn } from '@/shared/lib/utils';
import { deviceTimeZone } from '@/shared/utils/date';

type BillingStatusLineProps = {
  billing: BillingSummary;
  className?: string;
};

/** "Free trial · 5 days left", "Yearly · renews Mar 3, 2027", … in the current language. */
export const useBillingStatusText = () => {
  const t = useTranslations('billing');
  const tc = useTranslations('common');
  const dates = useDateText();

  return (billing: BillingSummary): string => {
    const plan = billing.plan ? t(`plans.${billing.plan}.name`) : t('status.plan');
    const days = tc('daysLeft', { count: billing.daysLeft });
    const date = billing.periodEnd ? dates.dayMonthYear(new Date(billing.periodEnd), deviceTimeZone()) : '';
    switch (billing.state) {
      case 'trial':
        return t('status.trial', { days });
      case 'trialing':
        return t('status.trialing', { plan, days });
      case 'active':
        return billing.periodEnd ? t('status.renews', { plan, date }) : t('status.active', { plan });
      case 'cancelled':
        return t('status.cancelled', { plan, date });
      default:
        return billing.status === 'expired' ? t('status.ended') : t('status.trialEnded');
    }
  };
};

export const BillingStatusLine = ({ billing, className }: BillingStatusLineProps) => {
  const statusText = useBillingStatusText();

  return (
    <p className={cn('text-sm font-semibold', billing.hasAccess ? 'text-foreground' : 'text-destructive', className)}>
      {statusText(billing)}
    </p>
  );
};
