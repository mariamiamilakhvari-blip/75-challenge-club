'use client';
import { InviteSwitchDialog } from '@/features/team/components/invite-switch-dialog';
import { useInviteResume } from '@/features/team/hooks/use-invite-resume';

// mounted in the signed-in layout: settles an invite link opened before signing in
export const PendingInvite = () => {
  const { confirmName, close } = useInviteResume();
  return <InviteSwitchDialog name={confirmName} onClose={close} />;
};
