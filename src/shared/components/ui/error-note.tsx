import { AlertCircle } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

import type { ReactNode } from 'react';


type ErrorNoteProps = {
  children: ReactNode;
  className?: string;
};

/** Error / failure message: dark orange text with an alert icon on a light orange tint (the palette has no red). */
export const ErrorNote = ({ children, className }: ErrorNoteProps) => (
  <p role="alert" className={cn('flex items-start gap-2 rounded-xl bg-warning px-3 py-2 text-sm font-medium text-warning-foreground', className)}>
    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
    <span>{children}</span>
  </p>
);
