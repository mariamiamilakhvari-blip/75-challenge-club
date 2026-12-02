import { Lock, Mail, Target } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BonusJournal } from '@/features/bonus/types/bonus.types';

type MyJournalProps = {
  journal: BonusJournal;
};

/** Day 75 summary: the Day 15 letter, every reflection answer and the next-75-days goal. Owner only. */
export const MyJournal = ({ journal }: MyJournalProps) => {
  const t = useTranslations('journey.diary');
  const empty = !journal.letter && !journal.goal && journal.reflections.length === 0;

  return (
    <section aria-labelledby="my-journal-heading" className="space-y-3 rounded-2xl bg-card p-4">
      <div>
        <h3 id="my-journal-heading" className="text-base font-bold">📝 {t('title')}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Lock className="size-3" aria-hidden />
          {t('private')}
        </p>
      </div>
      {empty && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
      {journal.letter && (
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <Mail className="size-3.5 text-primary" aria-hidden />
            {t('letter')}
          </p>
          <p className="whitespace-pre-line text-sm">{journal.letter}</p>
        </div>
      )}
      {journal.reflections.length > 0 && (
        <ul className="space-y-3">
          {journal.reflections.map((r) => (
            <li key={r.key} className="space-y-0.5">
              <p className="text-xs font-semibold text-muted-foreground">
                <span aria-hidden>{r.emoji}</span> {r.question}
              </p>
              <p className="whitespace-pre-line text-sm">{r.answer}</p>
            </li>
          ))}
        </ul>
      )}
      {journal.goal && (
        <div className="space-y-1 rounded-xl bg-primary/10 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
            <Target className="size-3.5" aria-hidden />
            {t('goal')}
          </p>
          <p className="whitespace-pre-line text-sm font-semibold">{journal.goal}</p>
        </div>
      )}
    </section>
  );
};
