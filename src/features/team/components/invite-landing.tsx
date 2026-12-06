'use client';
import { Info, LogIn, UserPlus, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { InviteSwitchDialog } from '@/features/team/components/invite-switch-dialog';
import { useStartInvite } from '@/features/team/hooks/use-start-invite';
import { InvitePreview } from '@/features/team/types/team.types';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';
import { MAX_TEAM_SIZE } from '@/shared/const/challenge.const';
import { initials } from '@/shared/utils/team-view';

type InviteLandingProps = {
  preview: InvitePreview;
};

/** What a friend sees on /invite/{code}: who invited them, the team, and "Join". */
export const InviteLanding = ({ preview }: InviteLandingProps) => {
  const t = useTranslations();
  const { start, pending, error, confirmName, closeConfirm } = useStartInvite(preview.code);

  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl border bg-card px-5 py-8 text-center shadow-sm animate-rise">
      <span className="flex size-14 items-center justify-center rounded-full bg-spark-soft text-spark-strong">
        <Users className="size-7" aria-hidden />
      </span>
      <h1 className="text-2xl font-extrabold">{t('invite.landing.invitedYou', { name: preview.inviterName })}</h1>

      <div className="flex flex-col items-center gap-2">
        <ul className="flex -space-x-2" aria-label={t('invite.landing.membersLabel')}>
          {preview.members.map((m) => (
            <li
              key={m.id}
              title={m.name}
              className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary-strong ring-2 ring-card"
            >
              <span aria-hidden>{initials(m.name)}</span>
              <span className="sr-only">{m.name}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {preview.hasTeam ? t('team.members', { count: preview.members.length, max: MAX_TEAM_SIZE }) : t('invite.landing.newTeam')}
        </p>
      </div>

      {preview.full && (
        <p className="flex items-start gap-2 rounded-2xl bg-accent px-4 py-3 text-left text-sm font-semibold text-primary-strong">
          <Info className="mt-px size-4 shrink-0" aria-hidden />
          {t('invite.landing.fullHint')}
        </p>
      )}

      <Button size="lg" className="h-14 w-full rounded-full text-base font-bold active:scale-95" disabled={pending} onClick={() => void start()}>
        <UserPlus className="size-5 shrink-0" aria-hidden />
        {t('invite.landing.join')}
      </Button>
      <Button variant="ghost" className="-mt-3 rounded-full text-primary-strong" disabled={pending} onClick={() => void start('existing')}>
        <LogIn className="size-4 shrink-0" aria-hidden />
        {t('invite.landing.haveAccount')}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      <InviteSwitchDialog name={confirmName} onClose={closeConfirm} />
    </div>
  );
};
