import { LegalDocument } from '@/features/legal/components/legal-document';
import { LegalPageShell } from '@/features/legal/components/legal-page-shell';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('privacy');

export default function PrivacyPage() {
  return (
    <LegalPageShell>
      <LegalDocument doc="privacy" />
    </LegalPageShell>
  );
}
