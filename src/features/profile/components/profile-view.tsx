'use client';
import { AlertCircle, CreditCard, LogOut, MapPin, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useLogout } from '@/features/auth/hooks/use-logout';
import { BillingStatusLine } from '@/features/billing/components/billing-status-line';
import { BonusBadges } from '@/features/bonus/components/bonus-badges';
import { useBonusBadges } from '@/features/bonus/hooks/use-bonus-badges';
import { JourneySection } from '@/features/journey/components/journey-section';
import { DayLetters } from '@/features/profile/components/day-letters';
import { DeleteAccountButton } from '@/features/profile/components/delete-account-button';
import { SettingsSection } from '@/features/profile/components/settings-section';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { Button } from '@/shared/components/ui/button';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { PLANS_ROUTE } from '@/shared/const/billing.const';
import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';
import { ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useInterestLabel } from '@/shared/hooks/use-interest-label';

export const ProfileView = () => {
  const t = useTranslations();
  const text = useChallengeText();
  const interestLabel = useInterestLabel();
  const { profile, loading, error } = useMyProfile();
  const { logout } = useLogout();
  const badges = useBonusBadges();

  if (!profile) {
    return (
      <p className="animate-rise text-sm text-muted-foreground">
        {loading ? t('profile.loading') : (error ?? t('profile.loadFailed'))}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <section className="animate-rise rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h1 className="text-2xl font-extrabold text-foreground">{profile.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          {profile.age !== null && <span>{profile.age}</span>}
          {profile.age !== null && profile.city && <span aria-hidden="true">·</span>}
          {profile.city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {profile.city}
            </span>
          )}
        </p>
        {profile.interests.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <li key={interest} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                {interestLabel(interest)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="animate-rise animate-rise-1 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
        <p className="text-sm font-semibold opacity-90">{profile.published ? t('profile.yourStreak') : t('profile.notPublished')}</p>
        <p className="mt-1 font-mono text-4xl font-bold">
          {t('common.day')} {profile.published ? profile.day : 0}
          <span className="text-lg font-semibold opacity-80"> / {CHALLENGE_LENGTH_DAYS}</span>
        </p>
        {badges.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase opacity-90">{t('profile.bonusBadges')}</p>
            <BonusBadges badges={badges} className="text-foreground" />
          </div>
        )}
      </section>

      {profile.published && <JourneySection />}

      <section className="animate-rise animate-rise-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">{t('profile.myChallenges')}</h2>
          <Button asChild variant="ghost" size="sm" className="rounded-full font-semibold text-primary">
            <Link href={ONBOARDING_ROUTE}>
              <Pencil className="size-3.5" />
              {t('profile.editChallenges')}
            </Link>
          </Button>
        </div>
        {profile.needsChallengeFix && profile.challenges.length > 0 && (
          <Link
            href={ONBOARDING_ROUTE}
            className="mb-3 flex items-start gap-2 rounded-xl bg-primary/10 p-3 text-sm font-medium text-foreground transition-colors hover:bg-primary/15"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {profile.missingRequired.length > 0 ? t('profile.missingRequired') : t('profile.wrongDays')}{' '}
              <span className="font-semibold text-primary">{t('profile.fixLink')}</span>
            </span>
          </Link>
        )}
        {profile.challenges.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('profile.noChallenges')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {profile.challenges.map((challenge) => (
              <li key={challenge.key} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ChallengeIcon challengeKey={challenge.key} size="sm" />
                  {text.title(challenge.key, challenge.title)}
                </span>
                <DayLetters challengeKey={challenge.key} days={challenge.days} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="animate-rise animate-rise-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-foreground">{t('profile.plan')}</h2>
          <BillingStatusLine billing={profile.billing} className="mt-0.5" />
        </div>
        <Button asChild variant={profile.billing.hasAccess ? 'outline' : 'default'} size="sm" className="shrink-0 rounded-full font-semibold">
          <Link href={PLANS_ROUTE}>
            <CreditCard className="size-3.5" />
            {t('profile.plans')}
          </Link>
        </Button>
      </section>

      <SettingsSection />

      <Button
        type="button"
        variant="outline"
        onClick={logout}
        className="animate-rise animate-rise-3 h-12 w-full rounded-full text-base font-semibold active:scale-95"
      >
        <LogOut className="size-4" />
        {t('profile.signOut')}
      </Button>
      <DeleteAccountButton />
    </div>
  );
};
