import { redirect } from 'next/navigation';
import { type ReactNode } from 'react';

import { ConsentPrompt } from '@/features/legal/components/consent-prompt';
import { PendingInvite } from '@/features/team/components/pending-invite';
import { AppShell } from '@/shared/components/layout/app-shell';
import { LocaleSync } from '@/shared/components/layout/locale-sync';
import { auth } from '@/shared/lib/auth';
import { SessionProvider } from '@/shared/providers/session-provider';
import { StoreProvider } from '@/shared/providers/store-provider';

type SessionUser = { language?: string };

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session) redirect('/sign-in');
  const user = session.user as SessionUser | undefined;

  return (
    <SessionProvider>
      <StoreProvider>
        <LocaleSync saved={user?.language ?? ''} />
        <PendingInvite />
        <ConsentPrompt />
        <AppShell>{children}</AppShell>
      </StoreProvider>
    </SessionProvider>
  );
}
