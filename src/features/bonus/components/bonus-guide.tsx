import { Lightbulb, ShieldAlert, Sparkles, Sprout } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';

import type { ReactNode } from 'react';


type BonusGuideProps = {
  bonus: Pick<UnlockedBonus, 'enjoy' | 'grow' | 'tip' | 'safety'>;
};

const Line = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <li className="flex items-start gap-2.5">
    <span className="mt-0.5 shrink-0 text-primary" aria-hidden>{icon}</span>
    <span>
      <span className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </span>
  </li>
);

/** "Make it enjoyable", "Grow", the tip and an always-visible safety note. */
export const BonusGuide = ({ bonus }: BonusGuideProps) => {
  const t = useTranslations('bonus');

  return (
    <div className="space-y-3">
      {bonus.safety && (
        <p role="note" className="flex items-start gap-2 rounded-xl bg-destructive/10 px-3 py-2.5 text-sm text-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          <span>
            <span className="font-bold">{t('safetyLabel')}: </span>
            {bonus.safety}
          </span>
        </p>
      )}
      <ul className="space-y-3 rounded-xl bg-card px-3 py-3 text-sm">
        {bonus.enjoy && <Line icon={<Sparkles className="size-4" />} label={t('enjoyLabel')}>{bonus.enjoy}</Line>}
        {bonus.grow && <Line icon={<Sprout className="size-4" />} label={t('growLabel')}>{bonus.grow}</Line>}
        {bonus.tip && <Line icon={<Lightbulb className="size-4" />} label={t('tipLabel')}>{bonus.tip}</Line>}
      </ul>
    </div>
  );
};
