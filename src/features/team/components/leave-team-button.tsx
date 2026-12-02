'use client';
import { LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useLeaveTeam } from '@/features/team/hooks/use-leave-team';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';

type LeaveTeamButtonProps = {
  onLeft: () => Promise<void> | void;
};

export const LeaveTeamButton = ({ onLeft }: LeaveTeamButtonProps) => {
  const t = useTranslations('team.leave');
  const [open, setOpen] = useState(false);
  const { leave, leaving, error } = useLeaveTeam(async () => {
    setOpen(false);
    await onLeft();
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="w-full rounded-full text-muted-foreground">
          <LogOut aria-hidden />
          {t('button')}
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        {error && <ErrorNote>{error}</ErrorNote>}
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={() => setOpen(false)}>
            {t('stay')}
          </Button>
          <Button variant="destructive" className="rounded-full" disabled={leaving} onClick={() => void leave()}>
            {leaving ? t('leaving') : t('button')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
