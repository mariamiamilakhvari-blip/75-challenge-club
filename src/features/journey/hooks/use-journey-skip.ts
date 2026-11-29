'use client';
import { useState } from 'react';

import { JourneyKind } from '@/shared/const/journey.const';

const storageKey = (attemptId: string, kind: JourneyKind) => `journey-skipped:${attemptId}:${kind}`;

function skippedBefore(id: string): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(id) !== null;
  } catch {
    return false;
  }
}

/** Remembers "Skip" on the Today photo step per attempt (the photo can still be added from Profile). */
export const useJourneySkip = (attemptId: string, kind: JourneyKind) => {
  const id = storageKey(attemptId, kind);
  const [skipped, setSkipped] = useState(() => skippedBefore(id));

  const skip = () => {
    setSkipped(true);
    try {
      window.localStorage.setItem(id, new Date().toISOString());
    } catch {
      // private mode: the step shows again next visit
    }
  };

  return { skipped, skip };
};
