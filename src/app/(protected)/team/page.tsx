import { TeamScreen } from '@/features/team/components/team-screen';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('team');

export default function TeamPage() {
  return <TeamScreen />;
}
