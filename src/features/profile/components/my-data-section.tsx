'use client';
import { Download, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { DeleteAccountButton } from '@/features/profile/components/delete-account-button';
import { useDownloadData } from '@/features/profile/hooks/use-download-data';
import { LegalLinks } from '@/shared/components/layout/legal-links';
import { Button } from '@/shared/components/ui/button';
import { ErrorNote } from '@/shared/components/ui/error-note';

/** Profile → Settings → My data: download a copy, delete the account, read the legal pages. */
export const MyDataSection = () => {
  const t = useTranslations('legal.myData');
  const { download, busy, error } = useDownloadData();

  return (
    <div className="space-y-3 border-t border-border pt-3">
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ShieldCheck className="size-4 text-primary" aria-hidden />
          {t('title')}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('hint')}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => void download()}
        className="h-11 w-full rounded-full font-semibold active:scale-95"
      >
        <Download className="size-4" aria-hidden />
        {busy ? t('downloading') : t('download')}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      <DeleteAccountButton />
      <LegalLinks />
    </div>
  );
};
