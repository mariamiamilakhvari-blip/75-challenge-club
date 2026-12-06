import { RotateCcw, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { InviteButton } from '@/features/team/components/invite-button';
import { Button } from '@/shared/components/ui/button';

type DiscoverEmptyProps = {
  onReset: () => void;
};

export const DiscoverEmpty = ({ onReset }: DiscoverEmptyProps) => {
  const t = useTranslations('discover.empty');

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-12 text-center animate-rise">
      <div className="flex size-14 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
        <Sparkles className="size-7" aria-hidden />
      </div>
      <div>
        <h2 className="text-xl font-extrabold">{t('title')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('text')}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" className="rounded-full active:scale-95" onClick={onReset}>
          <RotateCcw aria-hidden />
          {t('reset')}
        </Button>
        <InviteButton />
      </div>
    </div>
  );
};
