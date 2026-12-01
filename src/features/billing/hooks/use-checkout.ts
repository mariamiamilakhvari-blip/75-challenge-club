'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { BillingPlan, CheckoutResult } from '@/features/billing/types/billing.types';
import { http } from '@/shared/lib/http';

// API error code → message key (billing.*)
const ERROR_KEYS: Record<string, string> = {
  ALREADY_SUBSCRIBED: 'alreadySubscribed',
  BILLING_NOT_CONFIGURED: 'notConfigured',
};

export const useCheckout = () => {
  const t = useTranslations('billing');
  const [pendingPlan, setPendingPlan] = useState<BillingPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sends the browser to Dodo's hosted checkout; it returns to /plans?checkout=success.
  const startCheckout = async (plan: BillingPlan) => {
    setPendingPlan(plan);
    setError(null);
    try {
      const { checkoutUrl } = await http.post<CheckoutResult>('/billing/checkout', { plan });
      window.location.assign(checkoutUrl);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setError(t(ERROR_KEYS[code] ?? 'checkoutFailed'));
      setPendingPlan(null);
    }
  };

  const openPortal = async () => {
    setError(null);
    try {
      const { url } = await http.post<{ url: string }>('/billing/portal');
      window.location.assign(url);
    } catch {
      setError(t('portalFailed'));
    }
  };

  return { startCheckout, openPortal, pendingPlan, error };
};
