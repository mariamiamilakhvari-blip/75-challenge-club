import { ProfileCard } from '@/features/team/components/profile-card';
import { TeamCard } from '@/features/team/components/team-card';
import { DiscoverCard } from '@/features/team/types/team.types';

type DiscoverCardViewProps = {
  card: DiscoverCard;
};

export const DiscoverCardView = ({ card }: DiscoverCardViewProps) =>
  card.kind === 'team' ? <TeamCard card={card} /> : <ProfileCard card={card} />;
