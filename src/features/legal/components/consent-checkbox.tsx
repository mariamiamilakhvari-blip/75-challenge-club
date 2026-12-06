'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Checkbox } from '@/shared/components/ui/checkbox';
import { LEGAL_ROUTES } from '@/shared/const/routes.const';

type ConsentCheckboxProps = {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  invalid?: boolean;
};

// links open in a new tab so nothing typed in the form is lost
const legalLink = (href: string) => {
  const LegalLink = (chunks: ReactNode) => (
    <Link href={href} target="_blank" className="font-semibold text-primary underline underline-offset-2">
      {chunks}
    </Link>
  );
  return LegalLink;
};

/** Required "I agree to the Terms of Use and Privacy Policy" box. */
export const ConsentCheckbox = ({ id, checked, onChange, invalid = false }: ConsentCheckboxProps) => {
  const t = useTranslations('legal.consent');

  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => onChange(value === true)}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className="mt-0.5 size-5"
        />
        <label htmlFor={id} className="text-sm leading-snug text-foreground">
          {t.rich('agree', { terms: legalLink(LEGAL_ROUTES.terms), privacy: legalLink(LEGAL_ROUTES.privacy) })}
        </label>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {t('required')}
        </p>
      )}
    </div>
  );
};
