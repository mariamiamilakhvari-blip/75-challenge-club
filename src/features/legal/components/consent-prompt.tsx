'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ConsentCheckbox } from '@/features/legal/components/consent-checkbox';
import { useAcceptTerms } from '@/features/legal/hooks/use-accept-terms';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';

/**
 * Mounted in the signed-in layout. Accounts without a saved consent (Google sign-ups, accounts created
 * before the sign-up checkbox) are asked once; the app stays behind the dialog until they agree.
 */
export const ConsentPrompt = () => {
  const t = useTranslations('legal.consent');
  const { profile } = useMyProfile();
  const { accept, busy, error } = useAcceptTerms();
  const [checked, setChecked] = useState(false);
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (checked) void accept();
  };

  return (
    <Dialog open={Boolean(profile?.needsConsent)}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className="rounded-2xl"
      >
        <DialogHeader>
          <DialogTitle>{t('promptTitle')}</DialogTitle>
          <DialogDescription>{t('promptText')}</DialogDescription>
        </DialogHeader>
        <ConsentCheckbox id="consent-prompt" checked={checked} onChange={setChecked} invalid={tried && !checked} />
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button disabled={busy} onClick={submit} className="h-12 w-full rounded-full text-base font-semibold active:scale-95">
          {t('continue')}
        </Button>
      </DialogContent>
    </Dialog>
  );
};
