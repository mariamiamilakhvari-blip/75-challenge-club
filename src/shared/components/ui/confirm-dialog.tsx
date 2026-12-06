'use client';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { ErrorNote } from '@/shared/components/ui/error-note';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  // shown inside the dialog, e.g. when the confirm action failed
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
  // closing via overlay / Escape; defaults to onCancel
  onDismiss?: () => void;
};

export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  error = null,
  onCancel,
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && (onDismiss ?? onCancel)()}>
    <DialogContent className="rounded-2xl">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {error && <ErrorNote>{error}</ErrorNote>}
      <DialogFooter className="gap-2">
        <Button variant="outline" className="rounded-full" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={destructive ? 'destructive' : 'default'} className="rounded-full" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
