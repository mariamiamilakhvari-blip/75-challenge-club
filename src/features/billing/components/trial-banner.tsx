'use client';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { PLANS_ROUTE } from '@/shared/const/billing.const';

// Small reminder during the free week; hidden once the user is on a plan.
export const TrialBanner = () => {
  const t = useTranslations();
  const { profile } = useMyProfile();
  const billing = profile?.billing;
  if (!billing || billing.state !== 'trial') return null;

  return (
    <Link
      href={PLANS_ROUTE}
      className="flex items-center gap-2 rounded-2xl bg-accent px-4 py-3 text-sm transition-colors hover:bg-accent/80"
    >
      <Sparkles className="size-4 shrink-0 text-primary-strong" aria-hidden />
      <span className="flex-1 font-medium">{t('billing.banner.trial', { days: t('common.daysLeft', { count: billing.daysLeft }) })}</span>
      <span className="shrink-0 font-semibold text-primary-strong">{t('billing.banner.seePlans')}</span>
    </Link>
  );
};
