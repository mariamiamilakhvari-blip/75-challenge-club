import type { JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';

// A photo as its owner sees it (private ones included).
export type JourneyPhoto = {
  id: string;
  kind: JourneyKind;
  attemptStart: string;
  visibility: JourneyVisibility;
  // signed, auto-format delivery URL
  url: string;
};

export type JourneyAttempt = {
  attemptStart: string;
  start: JourneyPhoto | null;
  finish: JourneyPhoto | null;
};

export type MyJourney = {
  day: number;
  current: JourneyAttempt;
  canAdd: Record<JourneyKind, boolean>;
  // earlier attempts that have at least one photo, newest first
  history: JourneyAttempt[];
};

// What other users may see: public photos only.
export type PublicJourneyPhoto = {
  id: string;
  kind: JourneyKind;
  attemptStart: string;
  url: string;
};

export type TodayJourney = {
  attemptId: string;
  prompt: JourneyKind | null;
  start: JourneyPhoto | null;
  finish: JourneyPhoto | null;
};
