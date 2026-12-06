import { LegalDocument } from '@/features/legal/components/legal-document';
import { LegalPageShell } from '@/features/legal/components/legal-page-shell';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('terms');

export default function TermsPage() {
  return (
    <LegalPageShell>
      <LegalDocument doc="terms" />
    </LegalPageShell>
  );
}
