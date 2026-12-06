'use client';
import { useTranslations } from 'next-intl';

import { useInviteConfirm } from '@/features/team/hooks/use-invite-confirm';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';

type InviteSwitchDialogProps = {
  // inviter's name; null keeps the dialog closed
  name: string | null;
  onClose: () => void;
};

/** "Leave your current team and join {name}'s team?" — the user's Day and progress go with them. */
export const InviteSwitchDialog = ({ name, onClose }: InviteSwitchDialogProps) => {
  const t = useTranslations('invite.switch');
  const { answer, busy, error } = useInviteConfirm(onClose);

  return (
    <ConfirmDialog
      open={name !== null}
      title={t('title', { name: name ?? '' })}
      description={t('description')}
      confirmLabel={t('confirm')}
      cancelLabel={t('cancel')}
      busy={busy}
      error={error}
      onConfirm={() => void answer(true)}
      onCancel={() => void answer(false)}
    />
  );
};
