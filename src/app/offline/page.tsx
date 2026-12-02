import { OfflineScreen } from '@/shared/components/layout/offline-screen';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('offline');

export default function OfflinePage() {
  return <OfflineScreen />;
}
