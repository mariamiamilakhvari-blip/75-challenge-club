'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { TeamBadges } from '@/features/bonus/components/team-badges';
import { TeamBonusSection } from '@/features/bonus/components/team-bonus-section';
import { BoardViewToggle } from '@/features/team/components/board-view-toggle';
import { CellSheet } from '@/features/team/components/cell-sheet';
import { ChallengeSheet } from '@/features/team/components/challenge-sheet';
import { DayCompleteNotes } from '@/features/team/components/day-complete-notes';
import { InviteButton } from '@/features/team/components/invite-button';
import { LeaveTeamButton } from '@/features/team/components/leave-team-button';
import { MemberDaySheet } from '@/features/team/components/member-day-sheet';
import { NoTeamState } from '@/features/team/components/no-team-state';
import { PlanFeed } from '@/features/team/components/plan-feed';
import { SharedEmpty } from '@/features/team/components/shared-empty';
import { TeamGrid } from '@/features/team/components/team-grid';
import { TeamHeader } from '@/features/team/components/team-header';
import { TeamNews } from '@/features/team/components/team-news';
import { TodayBoard } from '@/features/team/components/today-board';
import { useDayProposalActions } from '@/features/team/hooks/use-day-proposal-actions';
import { usePlanActions } from '@/features/team/hooks/use-plan-actions';
import { useTeamBoard } from '@/features/team/hooks/use-team-board';
import { useToggleJoin } from '@/features/team/hooks/use-toggle-join';
import { BoardView, TeamMember } from '@/features/team/types/team.types';
import { PageHeader } from '@/shared/components/layout/page-header';
import { Button } from '@/shared/components/ui/button';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';

export const TeamScreen = () => {
  const t = useTranslations();
  const { board, noTeam, loading, error, reload } = useTeamBoard();
  const { toggle, pendingId } = useToggleJoin(reload);
  const plans = usePlanActions(reload);
  const proposals = useDayProposalActions(reload);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [openCell, setOpenCell] = useState<{ key: string; day: number } | null>(null);
  const [view, setView] = useState<BoardView>('today');
  const [viewingMember, setViewingMember] = useState<TeamMember | null>(null);

  if (loading) {
    return (
      <>
        <PageHeader title={t('team.title')} />
        <div className="h-96 animate-pulse rounded-2xl bg-muted" aria-label={t('team.loadingLabel')} />
      </>
    );
  }

  if (noTeam || !board) {
    return (
      <>
        <PageHeader title={t('team.title')} />
        {error ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" className="rounded-full" onClick={() => void reload()}>
              {t('common.tryAgain')}
            </Button>
          </div>
        ) : (
          <NoTeamState />
        )}
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('team.title')} subtitle={t('team.members', { count: board.members.length, max: MAX_TEAM_SIZE })} />
      <div className="flex flex-col gap-8">
        <TeamHeader members={board.members} onSelect={setViewingMember} />
        <TeamNews news={board.news} />
        {board.members.length < MAX_TEAM_SIZE && <InviteButton variant="outline" className="w-full" />}
        <DayCompleteNotes members={board.members} />
        {board.teamBadges.length > 0 && <TeamBadges badges={board.teamBadges} />}
        {board.bonuses.length > 0 && <TeamBonusSection bonuses={board.bonuses} members={board.members} />}
        <section aria-label={t('team.week')} className="flex flex-col gap-4 animate-rise animate-rise-2">
          {board.grid.length > 0 ? (
            <>
              <BoardViewToggle view={view} onChange={setView} />
              <div role="tabpanel" id="board-panel" aria-labelledby={`board-tab-${view}`}>
                {view === 'today' ? (
                  <TodayBoard board={board} onOpenChallenge={setOpenKey} />
                ) : (
                  <TeamGrid
                    rows={board.grid}
                    members={board.members}
                    todayIndex={board.todayIndex}
                    onOpenChallenge={setOpenKey}
                    onOpenCell={(key, day) => setOpenCell({ key, day })}
                  />
                )}
              </div>
            </>
          ) : (
            <SharedEmpty memberChallenges={board.memberChallenges} />
          )}
        </section>
        <section aria-labelledby="plans-heading" className="flex flex-col gap-3 animate-rise animate-rise-3">
          <h2 id="plans-heading" className="text-lg font-bold">{t('team.plansComments')}</h2>
          <PlanFeed
            board={board}
            plans={plans}
            joinPendingId={pendingId}
            onToggleCheckInJoin={(id) => void toggle(id)}
            onOpenChallenge={setOpenKey}
          />
        </section>
        <LeaveTeamButton onLeft={reload} />
      </div>
      <ChallengeSheet
        board={board}
        challengeKey={openKey}
        plans={plans}
        proposals={proposals}
        joinPendingId={pendingId}
        onToggleCheckInJoin={(id) => void toggle(id)}
        onClose={() => setOpenKey(null)}
      />
      <MemberDaySheet
        member={viewingMember}
        grid={board.grid}
        todayIndex={board.todayIndex}
        onOpenChallenge={(key) => {
          setViewingMember(null);
          setOpenKey(key);
        }}
        onClose={() => setViewingMember(null)}
      />
      <CellSheet
        row={board.grid.find((r) => r.key === openCell?.key) ?? null}
        dayIndex={openCell?.day ?? 0}
        members={board.members}
        onClose={() => setOpenCell(null)}
      />
    </>
  );
};
