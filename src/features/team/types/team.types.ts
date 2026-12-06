import { BonusBadge, TeamBonus } from '@/features/bonus/types/bonus.types';
import { PublicJourneyPhoto } from '@/features/journey/types/journey.types';
import { Profile, UserChallenge } from '@/features/profile/types/profile.types';
import { ChallengeKind } from '@/shared/const/challenge.const';
import { MatchLabel, SharedChallenge } from '@/shared/utils/match';
import { PlanDetails } from '@/shared/utils/plan-rules';

// a member as shown on Discover cards: their own Day, whatever team they're in
export type DiscoverMember = {
  id: string;
  name: string;
  day: number;
};

type DiscoverMatch = {
  // 0–100
  match: number;
  label: MatchLabel;
  // what the viewer has in common with them (optional challenges + shared scheduled days)
  shared: SharedChallenge[];
};

export type PersonCard = DiscoverMatch & {
  kind: 'person';
  id: string;
  name: string;
  age: number | null;
  city: string;
  interests: string[];
  day: number;
  // public before/after photos only
  journey: PublicJourneyPhoto[];
};

export type TeamCard = DiscoverMatch & {
  kind: 'team';
  id: string;
  members: DiscoverMember[];
};

export type DiscoverCard = PersonCard | TeamCard;

export type DiscoverKind = DiscoverCard['kind'];

export type TeamEventKind = 'joined' | 'left';

// someone joined or left, shown to the rest of the team
export type TeamNews = {
  id: string;
  kind: TeamEventKind;
  name: string;
  at: string;
};

export type TeamMember = {
  id: string;
  name: string;
  day: number;
  isMe: boolean;
  // today's progress in the member's own timezone
  todayDone: number;
  todayTotal: number;
  // public before/after photos only
  journey: PublicJourneyPhoto[];
};

// done: checked in · pending: today, not yet · missed: past day, not done · upcoming: later this week
export type CellStatus = 'done' | 'pending' | 'missed' | 'upcoming';

export type TeamCellMember = {
  userId: string;
  status: CellStatus;
  comment: string;
};

export type TeamCell = {
  date: string;
  // members who have this challenge on this weekday
  members: TeamCellMember[];
};

export type DayProposalView = {
  id: string;
  days: number[];
  proposerId: string;
  proposerName: string;
  acceptedIds: string[];
  declinedIds: string[];
  myResponse: 'accepted' | 'declined' | null;
  isMine: boolean;
};

export type TeamGridRow = {
  key: string;
  title: string;
  kind: ChallengeKind;
  // scheduled presets: exact day count a shared-days proposal must have
  requiredDays: number | null;
  cells: TeamCell[];
  proposal: DayProposalView | null;
};

export type PlanReply = {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
  isMine: boolean;
};

export type TeamPlan = {
  id: string;
  userId: string;
  userName: string;
  isMine: boolean;
  challengeKey: string;
  challengeTitle: string;
  details: PlanDetails;
  createdAt: string;
  joinable: boolean;
  joiners: { id: string; name: string }[];
  joinedByMe: boolean;
  replies: PlanReply[];
};

export type TeamComment = {
  id: string;
  userId: string;
  userName: string;
  challengeKey: string;
  challengeTitle: string;
  comment: string;
  date: string;
  joiners: { id: string; name: string }[];
  joinedByMe: boolean;
  isMine: boolean;
};

export type TeamBoard = {
  teamId: string;
  members: TeamMember[];
  memberChallenges: { userId: string; name: string; challenges: UserChallenge[] }[];
  grid: TeamGridRow[];
  today: string;
  todayIndex: number;
  // Mon..Sun dates of the viewer's current week
  weekDates: string[];
  comments: TeamComment[];
  plans: TeamPlan[];
  // bonuses open for the viewer only; teammates who haven't reached one show as locked
  bonuses: TeamBonus[];
  // bonuses every member completed: shared team badges
  teamBadges: BonusBadge[];
  // recent joins and leaves by others, newest first
  news: TeamNews[];
};

export type BoardView = 'today' | 'week';

export type InviteLink = {
  code: string;
  url: string;
};

// what a friend sees on /invite/{code}
export type InvitePreview = {
  code: string;
  inviterName: string;
  // the inviter's team (or just the inviter when they have no team yet)
  members: { id: string; name: string }[];
  hasTeam: boolean;
  full: boolean;
};

// joined: in the inviter's team now · full: team was 6/6 · own: opened their own link
// confirm: friend is in another team — ask before switching
export type InviteOutcome = 'joined' | 'full' | 'own' | 'confirm';

// next step after a remembered invite is looked at: go somewhere, ask to switch teams, or nothing
export type InviteStep = {
  next: string | null;
  // inviter's name when the friend must confirm leaving their current team
  confirmName: string | null;
};

// publish response: the profile plus how a remembered invite was settled and where to go next
export type PublishResult = Profile & { invite: InviteOutcome | null; next: string };
