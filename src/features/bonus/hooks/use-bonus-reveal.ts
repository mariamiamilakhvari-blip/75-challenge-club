'use client';
import { useEffect, useState } from 'react';

const storageKey = (attemptId: string, key: string) => `bonus-revealed:${attemptId}:${key}`;

function seenBefore(id: string): boolean {
  try {
    return typeof window === 'undefined' || window.localStorage.getItem(id) !== null;
  } catch {
    return true;
  }
}

/**
 * True the first time this attempt's bonus is shown on this device, so the surprise plays once.
 * Only rendered after Today's data loads on the client, so reading storage during render is safe.
 */
export const useBonusReveal = (attemptId: string, key: string) => {
  const id = storageKey(attemptId, key);
  const [fresh] = useState(() => !seenBefore(id));

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(id)) window.localStorage.setItem(id, new Date().toISOString());
    } catch {
      // private mode: the reveal simply plays again next time
    }
  }, [id]);

  return fresh;
};
