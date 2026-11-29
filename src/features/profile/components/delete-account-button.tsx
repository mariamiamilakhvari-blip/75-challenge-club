'use client';
import { useState } from 'react';

import { useDeleteAccount } from '@/features/profile/hooks/use-delete-account';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';

export const DeleteAccountButton = () => {
  const [confirming, setConfirming] = useState(false);
  const { deleteAccount, busy, error } = useDeleteAccount();

  return (
    <div className="space-y-1 text-center">
      <Button variant="ghost" className="rounded-full text-sm font-semibold text-destructive" onClick={() => setConfirming(true)}>
        Delete account
      </Button>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <ConfirmDialog
        open={confirming}
        title="Delete your account?"
        description="Your profile, check-ins, plans, badges and all journey photos are deleted for good. You leave your team."
        confirmLabel={busy ? 'Deleting…' : 'Delete everything'}
        destructive
        busy={busy}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          void deleteAccount();
        }}
      />
    </div>
  );
};
