'use client';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { PlanOptions } from '@/features/billing/components/plan-options';

export const SubscribeWall = () => {
  const t = useTranslations('billing.wall');

  return (
    <div className="animate-rise space-y-6 pt-4">
      <div className="space-y-2 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
          <Lock className="size-6" aria-hidden />
        </span>
        <h2 className="text-2xl font-extrabold">{t('title')}</h2>
        <p className="text-sm text-muted-foreground">{t('text')}</p>
      </div>
      <PlanOptions trialDaysLeft={0} />
    </div>
  );
};
