'use client';
import { useTranslations } from 'next-intl';

import { BoardView } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';



type BoardViewToggleProps = {
  view: BoardView;
  onChange: (view: BoardView) => void;
};

const VIEWS: BoardView[] = ['today', 'week'];

export const BoardViewToggle = ({ view, onChange }: BoardViewToggleProps) => {
  const t = useTranslations('team.view');

  return (
    <div role="tablist" aria-label={t('label')} className="grid grid-cols-2 rounded-full bg-muted p-1">
      {VIEWS.map((v) => (
        <button
          key={v}
          type="button"
          role="tab"
          id={`board-tab-${v}`}
          aria-selected={view === v}
          aria-controls="board-panel"
          onClick={() => onChange(v)}
          className={cn(
            'h-9 rounded-full text-sm font-semibold transition-all active:scale-95',
            view === v ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {t(v)}
        </button>
      ))}
    </div>
  );
};
