import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { LEGAL_ROUTES } from '@/shared/const/routes.const';
import { cn } from '@/shared/lib/utils';

type LegalLinksProps = {
  className?: string;
  // open in a new tab (inside forms and dialogs, so nothing typed is lost)
  newTab?: boolean;
};

/** "Terms of Use · Privacy Policy" */
export const LegalLinks = ({ className, newTab = false }: LegalLinksProps) => {
  const t = useTranslations('legal');
  const target = newTab ? '_blank' : undefined;
  const link = 'font-semibold underline-offset-4 hover:text-primary hover:underline';

  return (
    <nav aria-label={t('navLabel')} className={cn('flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-muted-foreground', className)}>
      <Link href={LEGAL_ROUTES.terms} target={target} className={link}>
        {t('termsLink')}
      </Link>
      <span aria-hidden>·</span>
      <Link href={LEGAL_ROUTES.privacy} target={target} className={link}>
        {t('privacyLink')}
      </Link>
    </nav>
  );
};
