import { TodayScreen } from '@/features/checkin/components/today-screen';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('today');

export default function TodayPage() {
  return <TodayScreen />;
}
