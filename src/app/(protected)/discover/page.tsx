import { Suspense } from 'react';

import { DiscoverScreen } from '@/features/team/components/discover-screen';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('discover');

export default function DiscoverPage() {
  return (
    <Suspense>
      <DiscoverScreen />
    </Suspense>
  );
}
