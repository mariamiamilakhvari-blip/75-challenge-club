'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

/** Invites a friend with the app link: the phone's share sheet, else the link is copied. */
export const useInviteFriend = () => {
  const t = useTranslations('discover.empty');
  const [message, setMessage] = useState<string | null>(null);

  const invite = async () => {
    setMessage(null);
    const url = window.location.origin;
    const text = t('inviteText');
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setMessage(t('inviteCopied'));
    } catch (err) {
      // closing the share sheet is not an error
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setMessage(t('inviteFailed'));
    }
  };

  return { invite, message };
};
