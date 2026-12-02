'use client';
import { useFormatter } from 'next-intl';

import { MemberStatusList } from '@/features/team/components/member-status-list';
import { TeamGridRow, TeamMember } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { useWeekdays } from '@/shared/hooks/use-weekdays';
import { utcDate } from '@/shared/utils/date';

type CellSheetProps = {
  row: TeamGridRow | null;
  dayIndex: number;
  members: TeamMember[];
  onClose: () => void;
};

export const CellSheet = ({ row, dayIndex, members, onClose }: CellSheetProps) => {
  const format = useFormatter();
  const text = useChallengeText();
  const weekdays = useWeekdays();
  const cell = row?.cells[dayIndex];
  const date = cell ? format.dateTime(utcDate(cell.date), { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';

  return (
    <Sheet open={row !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-3xl pb-8">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-xl font-extrabold">
            {row && <ChallengeIcon challengeKey={row.key} className="size-6" />}
            {row ? text.title(row.key, row.title) : ''}
          </SheetTitle>
          <SheetDescription>
            {weekdays.short[dayIndex]} · {date}
          </SheetDescription>
        </SheetHeader>
        <div className="px-4">{cell && <MemberStatusList entries={cell.members} members={members} />}</div>
      </SheetContent>
    </Sheet>
  );
};
