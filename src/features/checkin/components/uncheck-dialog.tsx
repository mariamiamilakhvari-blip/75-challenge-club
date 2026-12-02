'use client';
import { useTranslations } from 'next-intl';

import { TodayItem } from '@/features/checkin/types/checkin.types';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useChallengeText } from '@/shared/hooks/use-challenge-text';

type UncheckDialogProps = {
  item: TodayItem | null;
  onClose: () => void;
  onConfirm: (item: TodayItem) => void;
};

export const UncheckDialog = ({ item, onClose, onConfirm }: UncheckDialogProps) => {
  const t = useTranslations('today.uncheck');
  const text = useChallengeText();
  const title = item ? text.title(item.key, item.title) : '';
  const confirm = () => {
    if (!item) return;
    onConfirm(item);
    onClose();
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t(item?.comment ? 'descriptionWithNote' : 'description', { title })}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" className="rounded-full" onClick={onClose}>
            {t('keep')}
          </Button>
          <Button variant="destructive" className="rounded-full" onClick={confirm}>
            {t('undo')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
