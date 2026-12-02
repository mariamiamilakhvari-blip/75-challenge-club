'use client';
import { useCallback, useState } from 'react';

import { ActiveCelebration, TodayCelebrations } from '@/features/celebration/types/celebration.types';
import { MilestoneDay } from '@/shared/const/celebration.const';
import { confettiLauncher } from '@/shared/lib/confetti';
import { http } from '@/shared/lib/http';
import { milestoneFor, pickCompleteLine } from '@/shared/utils/celebration';

/**
 * Runs when the last open challenge of the day is checked off: confetti + "Day N complete" card,
 * or the full-screen milestone (once per attempt, remembered server-side). Does nothing when the
 * user turned celebrations off.
 */
export const useCelebrate = () => {
  const [active, setActive] = useState<ActiveCelebration | null>(null);

  const markSeen = async (day: MilestoneDay) => {
    try {
      await http.post('/celebrations/milestones', { day });
    } catch {
      // not saved: the milestone may show once more later, which is harmless
    }
  };

  const celebrate = (day: number, settings: TodayCelebrations, onMilestoneSeen: (day: MilestoneDay) => void) => {
    if (!settings.enabled) return;
    const milestone = milestoneFor(day);
    if (milestone !== null && !settings.milestonesSeen.includes(milestone)) {
      setActive({ kind: 'milestone', day: milestone });
      onMilestoneSeen(milestone);
      void markSeen(milestone);
    } else {
      setActive({ kind: 'day', day, line: pickCompleteLine() });
    }
    void confettiLauncher.burst();
  };

  // stable, so the card's 3 s timer is not restarted by unrelated re-renders
  const close = useCallback(() => setActive(null), []);

  return { active, celebrate, close };
};
