import { useTranslations } from 'next-intl';

import { TeamBoard } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';

type SharedEmptyProps = {
  memberChallenges: TeamBoard['memberChallenges'];
};

export const SharedEmpty = ({ memberChallenges }: SharedEmptyProps) => {
  const t = useTranslations('team.sharedEmpty');
  const text = useChallengeText();

  return (
    <div className="rounded-2xl border border-dashed bg-card p-5">
      <h3 className="text-base font-bold">{t('title')}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{t('text')}</p>
      <ul className="mt-4 flex flex-col gap-4">
        {memberChallenges.map((m) => (
          <li key={m.userId}>
            <p className="text-sm font-semibold">{m.name}</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {m.challenges.map((c) => (
                <li key={c.key} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  <ChallengeIcon challengeKey={c.key} size="sm" />
                  {text.title(c.key, c.title)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};
