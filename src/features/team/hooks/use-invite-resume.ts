'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { InviteStep } from '@/features/team/types/team.types';
import { INVITE_PENDING_COOKIE } from '@/shared/const/invite.const';
import { http } from '@/shared/lib/http';

const hasPendingInvite = () => document.cookie.split('; ').some((c) => c === `${INVITE_PENDING_COOKIE}=1`);

/**
 * After signing in with an existing account: if an invite link was opened first, join the
 * inviter's team (→ /team), or return the inviter's name so the app can ask about switching.
 */
export const useInviteResume = () => {
  const router = useRouter();
  const [confirmName, setConfirmName] = useState<string | null>(null);

  useEffect(() => {
    if (!hasPendingInvite()) return;
    let cancelled = false;
    http
      .post<InviteStep>('/invite/resume')
      .then((step) => {
        if (cancelled) return;
        if (step.confirmName) setConfirmName(step.confirmName);
        else if (step.next) router.push(step.next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [router]);

  return { confirmName, close: () => setConfirmName(null) };
};
