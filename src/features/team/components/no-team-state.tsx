import { Compass, Users } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { InviteButton } from '@/features/team/components/invite-button';
import { Button } from '@/shared/components/ui/button';

export const NoTeamState = () => {
  const t = useTranslations('team.noTeam');

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-12 text-center animate-rise">
      <div className="flex size-14 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
        <Users className="size-7" aria-hidden />
      </div>
      <div>
        <h2 className="text-xl font-extrabold">{t('title')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('text')}</p>
      </div>
      <Button asChild size="lg" className="rounded-full font-bold">
        <Link href="/discover">
          <Compass aria-hidden />
          {t('cta')}
        </Link>
      </Button>
      <InviteButton variant="outline" />
    </div>
  );
};
