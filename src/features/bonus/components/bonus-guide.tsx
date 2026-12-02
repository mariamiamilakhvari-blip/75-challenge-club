'use client';
import { ChevronDown, type LucideIcon, MessageCircle, Moon, ShieldAlert, Sparkles, Sprout } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { UnlockedBonus } from '@/features/bonus/types/bonus.types';
import { cn } from '@/shared/lib/utils';

import type { ReactNode } from 'react';

type BonusGuideProps = {
  bonus: Pick<UnlockedBonus, 'tip' | 'grow' | 'question' | 'note' | 'safety'>;
};

const ICON_CLASS = 'size-5 shrink-0 text-brand';

const Line = ({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) => (
  <li className="flex items-start gap-2.5">
    <Icon aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
    <span>
      <span className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </span>
  </li>
);

/** Always visible: the short note and the safety note. Behind "More" (collapsed): Tip, Grow, Question. */
export const BonusGuide = ({ bonus }: BonusGuideProps) => {
  const t = useTranslations('bonus');
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="space-y-3">
      {bonus.note && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Moon aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
          {bonus.note}
        </p>
      )}
      {bonus.safety && (
        <p role="note" aria-label={t('safetyLabel')} className="flex items-start gap-2 rounded-xl bg-destructive/10 px-3 py-2.5 text-sm text-foreground">
          <ShieldAlert aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
          {bonus.safety}
        </p>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded-full text-sm font-semibold text-primary-strong active:scale-95"
      >
        {open ? t('lessLabel') : t('moreLabel')}
        <ChevronDown aria-hidden="true" strokeWidth={2} className={cn(ICON_CLASS, 'motion-safe:transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul id={panelId} className="space-y-3 rounded-xl bg-card px-3 py-3 text-sm animate-rise">
          <Line icon={Sparkles} label={t('tipLabel')}>{bonus.tip}</Line>
          <Line icon={Sprout} label={t('growLabel')}>{bonus.grow}</Line>
          <Line icon={MessageCircle} label={t('questionLabel')}>{bonus.question}</Line>
        </ul>
      )}
    </div>
  );
};
