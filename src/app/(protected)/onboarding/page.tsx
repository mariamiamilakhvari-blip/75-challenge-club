import { OnboardingFlow } from '@/features/profile/components/onboarding-flow';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('onboarding');

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
