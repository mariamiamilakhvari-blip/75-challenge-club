'use client';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { PublicJourneyStrip } from '@/features/journey/components/public-journey-strip';
import { ProgressAvatar } from '@/features/team/components/progress-avatar';
import { TeamGridRow, TeamMember } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { cn } from '@/shared/lib/utils';
import { memberDay } from '@/shared/utils/team-view';

type MemberDaySheetProps = {
  member: TeamMember | null;
  grid: TeamGridRow[];
  todayIndex: number;
  onOpenChallenge: (key: string) => void;
  onClose: () => void;
};

/** One member's day: progress, shared challenges scheduled today, public journey photos. */
export const MemberDaySheet = ({ member, grid, todayIndex, onOpenChallenge, onClose }: MemberDaySheetProps) => {
  const t = useTranslations();
  const text = useChallengeText();
  const items = member ? memberDay(grid, todayIndex, member.id) : [];

  return (
    <Sheet open={member !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-h-screen max-w-md overflow-y-auto rounded-t-3xl pb-8">
        {member && (
          <>
            <SheetHeader className="flex-row items-center gap-4">
              <ProgressAvatar name={member.name} done={member.todayDone} total={member.todayTotal} highlight={member.isMe} />
              <div className="min-w-0">
                <SheetTitle className="truncate text-xl font-extrabold">{member.isMe ? t('common.you') : member.name}</SheetTitle>
                <SheetDescription className="font-mono">
                  {t('team.memberDay.description', { day: member.day, done: member.todayDone, total: member.todayTotal })}
                </SheetDescription>
              </div>
            </SheetHeader>
            <div className="flex flex-col gap-6 px-4">
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-muted-foreground">{t('team.memberDay.shared')}</h3>
                {items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('team.memberDay.empty')}</p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {items.map(({ row, entry }) => {
                      const done = entry.status === 'done';
                      return (
                        <li key={row.key}>
                          <button
                            type="button"
                            onClick={() => onOpenChallenge(row.key)}
                            className="flex w-full items-start gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-muted/60 active:bg-muted"
                          >
                            <ChallengeIcon challengeKey={row.key} className="mt-0.5" />
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold leading-snug">{text.title(row.key, row.title)}</span>
                              {entry.comment && (
                                <span className="mt-0.5 block text-sm text-muted-foreground">{t('common.quoted', { text: entry.comment })}</span>
                              )}
                            </span>
                            <span
                              className={cn(
                                'flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                                done ? 'bg-success-soft text-success-strong' : 'bg-muted text-muted-foreground'
                              )}
                            >
                              {done && <Check className="size-3" aria-hidden />}
                              {t(`team.status.${entry.status}`)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
              {member.journey.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold text-muted-foreground">{t('team.memberDay.photos')}</h3>
                  <PublicJourneyStrip name={member.name} photos={member.journey} />
                </section>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
