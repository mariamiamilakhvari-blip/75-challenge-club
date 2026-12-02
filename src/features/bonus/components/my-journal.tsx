'use client';
import { ChevronDown, Lock, Mail, NotebookPen, Target } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { BonusIcon } from '@/features/bonus/components/bonus-icon';
import { BonusJournal } from '@/features/bonus/types/bonus.types';
import { cn } from '@/shared/lib/utils';

type MyJournalProps = {
  journal: BonusJournal;
};

const ICON_CLASS = 'size-5 shrink-0 text-brand';

/** Day 75 summary (collapsed): the Day 15 letter, every reflection answer and the next goal. Owner only. */
export const MyJournal = ({ journal }: MyJournalProps) => {
  const t = useTranslations('journey.diary');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const empty = !journal.letter && !journal.goal && journal.reflections.length === 0;

  return (
    <section aria-labelledby="my-journal-heading" className="space-y-3 rounded-2xl bg-card p-4">
      <h3 id="my-journal-heading" className="text-base font-bold">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center gap-2 text-left active:scale-95"
        >
          <NotebookPen aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
          <span className="flex-1">{t('title')}</span>
          <ChevronDown aria-hidden="true" strokeWidth={2} className={cn(ICON_CLASS, 'motion-safe:transition-transform', open && 'rotate-180')} />
        </button>
      </h3>
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" aria-hidden />
        {t('private')}
      </p>
      {open && (
        <div id={panelId} className="space-y-3 animate-rise">
          {empty && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
          {journal.letter && (
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                <Mail aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
                {t('letter')}
              </p>
              <p className="whitespace-pre-line text-sm">{journal.letter}</p>
            </div>
          )}
          {journal.reflections.length > 0 && (
            <ul className="space-y-3">
              {journal.reflections.map((r) => (
                <li key={r.key} className="space-y-0.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <BonusIcon icon={r.icon} />
                    {r.question}
                  </p>
                  <p className="whitespace-pre-line text-sm">{r.answer}</p>
                </li>
              ))}
            </ul>
          )}
          {journal.goal && (
            <div className="space-y-1 rounded-xl bg-accent p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary-strong">
                <Target aria-hidden="true" strokeWidth={2} className={ICON_CLASS} />
                {t('goal')}
              </p>
              <p className="whitespace-pre-line text-sm font-semibold">{journal.goal}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
