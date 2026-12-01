import { HomePage as MarketingHomePage } from '@/features/marketing/components/home-page';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('home');

export default function HomePage() {
  return <MarketingHomePage />;
}
