'use client';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { TodayItem as TodayItemType } from '@/features/checkin/types/checkin.types';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { MONTHLY_EXCEPTIONS_ALLOWED } from '@/shared/const/challenge.const';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { cn } from '@/shared/lib/utils';
import { exceptionNoun } from '@/shared/utils/challenge-rules';

type TodayItemProps = {
  item: TodayItemType;
  onSelect: (item: TodayItemType) => void;
  onException: (item: TodayItemType) => void;
};

export function allowanceUsed(item: TodayItemType): boolean {
  return (item.exceptionsUsed ?? 0) >= (item.exceptionsAllowed ?? MONTHLY_EXCEPTIONS_ALLOWED);
}

// message key under `allowance` for the monthly status line
function allowanceStatus(item: TodayItemType): 'extra' | 'used' | 'available' {
  const over = (item.exceptionsUsed ?? 0) > (item.exceptionsAllowed ?? MONTHLY_EXCEPTIONS_ALLOWED);
  if (item.exception && over) return 'extra';
  if (allowanceUsed(item)) return 'used';
  return 'available';
}

export const TodayItem = ({ item, onSelect, onException }: TodayItemProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const monthly = item.kind === 'monthly';
  const noun = exceptionNoun(item.key);
  // pop the checkbox only when it turns done while on screen (not for items already done on load)
  const [wasDone, setWasDone] = useState(item.done);
  const [pops, setPops] = useState(0);
  if (wasDone !== item.done) {
    setWasDone(item.done);
    if (item.done) setPops((count) => count + 1);
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border transition-colors',
        item.done ? 'border-success/40 bg-success/10' : 'border-border bg-card'
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-pressed={item.done}
        className={cn(
          'flex w-full items-center gap-4 px-4 py-4 text-left transition-all active:scale-95',
          !item.done && 'hover:bg-primary/5'
        )}
      >
        <span
          key={pops}
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
            item.done ? 'border-success bg-success text-success-foreground' : 'border-muted-foreground/40',
            item.done && pops > 0 && 'animate-check-pop'
          )}
        >
          {item.done && <Check className="size-5" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-muted-foreground">{t(`challengeKinds.${item.kind}`)}</span>
          <span className="flex items-center gap-2">
            <ChallengeIcon challengeKey={item.key} />
            <span className={cn('block truncate font-semibold', item.done && 'text-muted-foreground line-through')}>
              {text.title(item.key, item.title)}
            </span>
            {item.exception && (
              <Badge variant="outline" className="border-primary/40 text-primary">
                {t('allowance.badge', { noun })}
              </Badge>
            )}
          </span>
          {monthly && !item.done && (
            <span className="mt-1 block text-sm text-muted-foreground">{t('today.tapClean', { noun })}</span>
          )}
          {item.comment && <span className="mt-1 block truncate text-sm text-muted-foreground">{item.comment}</span>}
        </span>
      </button>
      {monthly && (
        <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
          <span className={cn('text-xs', allowanceUsed(item) ? 'text-destructive' : 'text-muted-foreground')}>
            {t(`allowance.${allowanceStatus(item)}`, { noun })}
          </span>
          {!item.done && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0 rounded-full active:scale-95"
              onClick={() => onException(item)}
            >
              {t('allowance.use', { noun })}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
