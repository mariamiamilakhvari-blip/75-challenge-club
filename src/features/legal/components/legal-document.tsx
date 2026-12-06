import { ShieldCheck, ScrollText } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { LegalSection } from '@/features/legal/components/legal-section';
import { PageHeader } from '@/shared/components/layout/page-header';
import { APP_TRIAL_DAYS, PLAN_CURRENCY, PLAN_OPTIONS } from '@/shared/const/billing.const';
import {
  LEGAL_UPDATED,
  LegalDoc,
  MIN_AGE,
  PRIVACY_EMAIL,
  PRIVACY_SECTIONS,
  SUPPORT_EMAIL,
  TERMS_SECTIONS,
} from '@/shared/const/legal.const';
import { LEGAL_ROUTES } from '@/shared/const/routes.const';
import { useDateText } from '@/shared/hooks/use-date-text';
import { utcDate } from '@/shared/utils/date';

// sections whose sentence introduces the list below it
const TEXT_FIRST = new Set(['services', 'subscription']);

/** /privacy and /terms: one readable column, texts from messages → legal. */
export const LegalDocument = ({ doc }: { doc: LegalDoc }) => {
  const t = useTranslations('legal');
  const format = useFormatter();
  const dates = useDateText();
  const price = (id: 'monthly' | 'yearly') =>
    format.number(PLAN_OPTIONS.find((plan) => plan.id === id)?.amount ?? 0, { style: 'currency', currency: PLAN_CURRENCY });
  const values = {
    minAge: MIN_AGE,
    trialDays: APP_TRIAL_DAYS,
    monthly: price('monthly'),
    yearly: price('yearly'),
    email: doc === 'privacy' ? PRIVACY_EMAIL : SUPPORT_EMAIL,
  };
  const sections = doc === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS;
  const other = doc === 'privacy' ? 'terms' : 'privacy';
  const OtherIcon = other === 'privacy' ? ShieldCheck : ScrollText;

  return (
    <div className="space-y-6">
      <PageHeader title={t(`${doc}.title`)} subtitle={t('updated', { date: dates.dayMonthYear(utcDate(LEGAL_UPDATED)) })} />
      <p className="animate-rise animate-rise-1 text-sm leading-relaxed text-muted-foreground">{t(`${doc}.intro`)}</p>
      <div className="animate-rise animate-rise-2 space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm">
        {sections.map((id) => {
          const key = `${doc}.sections.${id}`;
          const items = t.has(`${key}.items`) ? Object.values(t.raw(`${key}.items`) as Record<string, string>) : [];
          return (
            <LegalSection
              key={id}
              title={t(`${key}.title`, values)}
              text={t.has(`${key}.text`) ? t(`${key}.text`, values) : undefined}
              items={items}
              textFirst={TEXT_FIRST.has(id)}
            />
          );
        })}
      </div>
      <Link
        href={LEGAL_ROUTES[other]}
        className="flex items-center justify-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        <OtherIcon className="size-4" aria-hidden />
        {t(other === 'privacy' ? 'otherPrivacy' : 'otherTerms')}
      </Link>
    </div>
  );
};
