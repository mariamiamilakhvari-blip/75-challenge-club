import { Suspense } from 'react';

import { PlansScreen } from '@/features/billing/components/plans-screen';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('plans');

export default function PlansPage() {
  return (
    <Suspense>
      <PlansScreen />
    </Suspense>
  );
}
