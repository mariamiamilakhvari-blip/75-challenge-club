import { CellStatus } from '@/features/team/types/team.types';
import { cn } from '@/shared/lib/utils';
import { initials } from '@/shared/utils/team-view';

type MemberAvatarProps = {
  name: string;
  status: CellStatus;
  size?: 'sm' | 'md';
};

const STATUS_CLASS: Record<CellStatus, string> = {
  done: 'bg-success-strong text-success-foreground',
  pending: 'bg-card text-muted-foreground ring-veil',
  missed: 'bg-destructive/10 text-destructive',
  upcoming: 'bg-muted text-muted-foreground opacity-60',
};

// Full color = done; grey = not yet.
export const MemberAvatar = ({ name, status, size = 'sm' }: MemberAvatarProps) => (
  <span
    aria-hidden
    className={cn(
      'flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-background',
      size === 'sm' ? 'size-7 text-xs' : 'size-9 text-sm',
      STATUS_CLASS[status]
    )}
  >
    {initials(name).slice(0, 2)}
  </span>
);
