import {
  JOURNEY_FINISH_DAY,
  JOURNEY_FOLDER_ROOT,
  JOURNEY_START_LAST_DAY,
  JourneyKind,
} from '@/shared/const/journey.const';

export const journeyFolder = (userId: string): string => `${JOURNEY_FOLDER_ROOT}/${userId}`;

/** Start photo: days 1–3 of the attempt. Finish photo: from the last day on. */
export function canAddJourneyPhoto(kind: JourneyKind, day: number): boolean {
  return kind === 'start' ? day <= JOURNEY_START_LAST_DAY : day >= JOURNEY_FINISH_DAY;
}

/** Which optional photo step Today offers: start on Day 1, finish from Day 75, only while missing. */
export function journeyPrompt(day: number, has: { start: boolean; finish: boolean }): JourneyKind | null {
  if (day === 1 && !has.start) return 'start';
  if (day >= JOURNEY_FINISH_DAY && !has.finish) return 'finish';
  return null;
}
