'use client';
import { useTranslations } from 'next-intl';


import { CheckInCommentCard } from '@/features/team/components/checkin-comment-card';
import { MemberStatusList } from '@/features/team/components/member-status-list';
import { PlanCard } from '@/features/team/components/plan-card';
import { PlanForm } from '@/features/team/components/plan-form';
import { SharedDaysPanel } from '@/features/team/components/shared-days-panel';
import { useDayProposalActions } from '@/features/team/hooks/use-day-proposal-actions';
import { usePlanActions } from '@/features/team/hooks/use-plan-actions';
import { TeamBoard } from '@/features/team/types/team.types';
import { ChallengeIcon } from '@/shared/components/ui/challenge-icon';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';
import { planPrompt } from '@/shared/utils/plan-rules';
import { doneCount } from '@/shared/utils/team-view';

type ChallengeSheetProps = {
  board: TeamBoard;
  challengeKey: string | null;
  plans: ReturnType<typeof usePlanActions>;
  proposals: ReturnType<typeof useDayProposalActions>;
  joinPendingId: string | null;
  onToggleCheckInJoin: (id: string) => void;
  onClose: () => void;
};

export const ChallengeSheet = ({ board, challengeKey, plans, proposals, joinPendingId, onToggleCheckInJoin, onClose }: ChallengeSheetProps) => {
  const t = useTranslations('team');
  const text = useChallengeText();
  const row = board.grid.find((r) => r.key === challengeKey) ?? null;
  const challengePlans = board.plans.filter((p) => p.challengeKey === challengeKey);
  const comments = board.comments.filter((c) => c.challengeKey === challengeKey);
  const error = plans.error ?? proposals.error;
  const todayCell = row?.cells[board.todayIndex];
  // plans and comments only for workout / social / read; other challenges are one-tap
  const prompt = row ? planPrompt(row.key) : null;

  return (
    <Sheet open={row !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-h-screen max-w-md overflow-y-auto rounded-t-3xl pb-8">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-xl font-extrabold">
            {row && <ChallengeIcon challengeKey={row.key} size="sm" />}
            {row ? text.title(row.key, row.title) : ''}
          </SheetTitle>
          <SheetDescription>{t('sheet.description')}</SheetDescription>
        </SheetHeader>
        {row && (
          <div className="flex flex-col gap-6 px-4">
            {todayCell && todayCell.members.length > 0 && (
              <section className="flex flex-col gap-2">
                <h3 className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
                  {t('view.today')}
                  <span className="font-mono">{doneCount(todayCell)}/{todayCell.members.length}</span>
                </h3>
                <MemberStatusList entries={todayCell.members} members={board.members} />
              </section>
            )}
            {row.requiredDays !== null && (
              <SharedDaysPanel
                row={row}
                members={board.members}
                pending={proposals.pending}
                onPropose={proposals.propose}
                onRespond={(id, accept) => void proposals.respond(id, accept)}
              />
            )}
            {prompt && (
              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-muted-foreground">{t('plansComments')}</h3>
                <PlanForm challengeKey={row.key} prompt={prompt} busy={plans.pending === 'create'} onSubmit={plans.createPlan} />
                {error && <ErrorNote>{error}</ErrorNote>}
                {challengePlans.length + comments.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground">{t('sheet.empty')}</p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {challengePlans.map((plan) => (
                      <PlanCard
                        key={plan.id}
                        plan={plan}
                        pending={plans.pending}
                        onToggleJoin={(id) => void plans.toggleJoin(id)}
                        onReply={plans.reply}
                        onDelete={(id) => void plans.removePlan(id)}
                      />
                    ))}
                    {comments.map((c) => (
                      <CheckInCommentCard key={c.id} comment={c} today={board.today} pending={joinPendingId === c.id} onToggle={onToggleCheckInJoin} />
                    ))}
                  </ul>
                )}
              </section>
            )}
            {!prompt && error && <ErrorNote>{error}</ErrorNote>}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
