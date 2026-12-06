import { BillingSummary } from '@/features/billing/types/billing.types';

export type UserChallenge = {
  key: string;
  title: string;
  days: number[];
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  age: number | null;
  city: string;
  interests: string[];
  timezone: string;
  challenges: UserChallenge[];
  published: boolean;
  teamId: string | null;
  day: number;
  needsAbout: boolean;
  // required challenge keys the saved profile lacks
  missingRequired: string[];
  // saved challenges break current rules (missing required or invalid days)
  needsChallengeFix: boolean;
  billing: BillingSummary;
  // Profile → Settings → Celebrations (default on)
  celebrations: boolean;
  // no Terms/Privacy consent saved yet (Google sign-ups, accounts from before the checkbox)
  needsConsent: boolean;
};

export type AboutInput = {
  age: number;
  city: string;
  interests: string[];
  timezone: string;
};

export type ProfileState = {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
};

export type ProfileActions = {
  setProfile: (profile: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
};

export type ProfileStore = ProfileState & ProfileActions;

// Profile → Settings → My data → Download my data: only the requester's own data, no other users' details
export type DataExport = {
  exportedAt: string;
  account: {
    id: string;
    name: string;
    email: string;
    signIn: 'google' | 'password';
    age: number | null;
    city: string;
    interests: string[];
    timezone: string;
    language: string;
    createdAt: string | null;
    termsAcceptedAt: string | null;
  };
  challenge: {
    challenges: UserChallenge[];
    published: boolean;
    streakStart: string;
    celebrations: boolean;
  };
  // team id only: teammates' details are theirs, not part of this export
  team: { id: string } | null;
  subscription: { status: string; plan: string; periodEnd: string | null };
  checkIns: { date: string; challengeKey: string; comment: string; exception: boolean }[];
  plans: { createdAt: string | null; challengeKey: string; place: string; when: string; activity: string; book: string; author: string; note: string }[];
  planReplies: { createdAt: string | null; text: string }[];
  bonuses: {
    attemptStart: string;
    bonusKey: string;
    dates: string[];
    completedAt: string | null;
    comment: string;
    reflection: string;
    letter: string;
    goal: string;
  }[];
  journeyPhotos: { kind: string; attemptStart: string; visibility: string; createdAt: string | null; url: string | null }[];
};
