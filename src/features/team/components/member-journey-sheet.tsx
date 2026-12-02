'use client';
import { useTranslations } from 'next-intl';

import { PublicJourneyStrip } from '@/features/journey/components/public-journey-strip';
import { TeamMember } from '@/features/team/types/team.types';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet';

type MemberJourneySheetProps = {
  member: TeamMember | null;
  onClose: () => void;
};

/** A teammate's public before/after photos. */
export const MemberJourneySheet = ({ member, onClose }: MemberJourneySheetProps) => {
  const t = useTranslations('team');

  return (
    <Sheet open={member !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-3xl pb-8">
        <SheetHeader>
          <SheetTitle className="text-xl font-extrabold">{member?.name}</SheetTitle>
          <SheetDescription>{t('memberJourney', { day: member?.day ?? 0 })}</SheetDescription>
        </SheetHeader>
        <div className="px-4">{member && <PublicJourneyStrip name={member.name} photos={member.journey} />}</div>
      </SheetContent>
    </Sheet>
  );
};
