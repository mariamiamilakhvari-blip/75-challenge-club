import { Link2Off } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/shared/components/ui/button';

export const InviteInvalid = () => {
  const t = useTranslations('invite.landing');

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-12 text-center animate-rise">
      <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Link2Off className="size-7" aria-hidden />
      </span>
      <h1 className="text-xl font-extrabold">{t('invalidTitle')}</h1>
      <p className="text-sm text-muted-foreground">{t('invalidText')}</p>
      <Button asChild size="lg" className="rounded-full font-bold">
        <Link href="/sign-up">{t('signUp')}</Link>
      </Button>
    </div>
  );
};
