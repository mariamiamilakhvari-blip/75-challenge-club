'use client';
import { useTranslations } from 'next-intl';

import { AboutYouForm } from '@/features/profile/components/about-you-form';
import { ChallengePicker } from '@/features/profile/components/challenge-picker';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { PageHeader } from '@/shared/components/layout/page-header';

export const OnboardingFlow = () => {
  const t = useTranslations();
  const { profile, loading } = useMyProfile();

  if (loading && !profile) {
    return <p className="animate-rise text-sm text-muted-foreground">{t('common.loading')}</p>;
  }

  if (profile?.needsAbout) {
    return (
      <>
        <PageHeader
          title={t('onboarding.aboutTitle')}
          subtitle={t('onboarding.aboutSubtitle')}
        />
        <AboutYouForm profile={profile} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={t('onboarding.pickTitle')}
        subtitle={t('onboarding.pickSubtitle')}
      />
      <ChallengePicker />
    </>
  );
};
