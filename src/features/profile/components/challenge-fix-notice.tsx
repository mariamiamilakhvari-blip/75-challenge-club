import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useChallengeText } from '@/shared/hooks/use-challenge-text';

type ChallengeFixNoticeProps = {
  // required challenge keys the saved profile was missing
  missing: string[];
};

export const ChallengeFixNotice = ({ missing }: ChallengeFixNoticeProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const titles = missing.map((key) => text.title(key, key));

  return (
    <div role="status" className="flex gap-3 rounded-2xl border border-primary bg-primary/10 p-4 text-sm">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <div className="space-y-1 text-foreground">
        <p className="font-semibold">{t('picker.fixTitle')}</p>
        {titles.length > 0 && <p>{t('picker.fixAdded', { titles: titles.join(t('common.listSeparator')) })}</p>}
        <p className="text-muted-foreground">{t('picker.fixHint')}</p>
      </div>
    </div>
  );
};
