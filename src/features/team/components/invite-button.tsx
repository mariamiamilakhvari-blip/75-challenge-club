'use client';
import { UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ComponentProps, useState } from 'react';

import { InviteSheet } from '@/features/team/components/invite-sheet';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type InviteButtonProps = {
  variant?: ComponentProps<typeof Button>['variant'];
  className?: string;
};

/** "Invite a friend" → bottom sheet with the personal invite link (Discover and Team). */
export const InviteButton = ({ variant = 'default', className }: InviteButtonProps) => {
  const t = useTranslations('invite');
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant={variant} className={cn('rounded-full active:scale-95', className)} onClick={() => setOpen(true)}>
        <UserPlus aria-hidden />
        {t('button')}
      </Button>
      <InviteSheet open={open} onOpenChange={setOpen} />
    </>
  );
};
