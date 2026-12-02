'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useDeleteAccount } from '@/features/profile/hooks/use-delete-account';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';

export const DeleteAccountButton = () => {
  const t = useTranslations('profile');
  const [confirming, setConfirming] = useState(false);
  const { deleteAccount, busy, error } = useDeleteAccount();

  return (
    <div className="space-y-1 text-center">
      <Button variant="ghost" className="rounded-full text-sm font-semibold text-destructive" onClick={() => setConfirming(true)}>
        {t('deleteAccount')}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      <ConfirmDialog
        open={confirming}
        title={t('deleteTitle')}
        description={t('deleteDescription')}
        confirmLabel={busy ? t('deleting') : t('deleteConfirm')}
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
