import { ProfileView } from '@/features/profile/components/profile-view';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('profile');

export default function ProfilePage() {
  return <ProfileView />;
}
