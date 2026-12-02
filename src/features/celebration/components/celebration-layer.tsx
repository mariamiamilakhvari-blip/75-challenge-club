'use client';
import { DayCompleteCard } from '@/features/celebration/components/day-complete-card';
import { MilestoneScreen } from '@/features/celebration/components/milestone-screen';
import { ActiveCelebration } from '@/features/celebration/types/celebration.types';

type CelebrationLayerProps = {
  active: ActiveCelebration | null;
  onClose: () => void;
};

/** Renders the current celebration (day-complete card or milestone screen) on top of the Today screen. */
export const CelebrationLayer = ({ active, onClose }: CelebrationLayerProps) => {
  if (!active) return null;
  if (active.kind === 'milestone') return <MilestoneScreen day={active.day} onClose={onClose} />;
  return <DayCompleteCard key={`${active.day}:${active.line}`} day={active.day} line={active.line} onClose={onClose} />;
};
