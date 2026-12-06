import { Sparkles, ThumbsUp } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';
import { MatchLabel } from '@/shared/utils/match';

type MatchBadgeProps = {
  label: MatchLabel;
};

// "Great match" (solid blue) / "Good match" (light blue); nothing below a good match
export const MatchBadge = ({ label }: MatchBadgeProps) => {
  const t = useTranslations('discover.card');
  if (!label) return null;
  const Icon = label === 'great' ? Sparkles : ThumbsUp;

  return (
    <p
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold',
        label === 'great' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary-strong'
      )}
    >
      <Icon className="size-4" aria-hidden />
      {t(label)}
    </p>
  );
};
