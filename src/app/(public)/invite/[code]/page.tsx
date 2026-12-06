import { AuthPageShell } from '@/features/auth/components/auth-page-shell';
import { InviteInvalid } from '@/features/team/components/invite-invalid';
import { InviteLanding } from '@/features/team/components/invite-landing';
import { getInvitePreviewService } from '@/features/team/service/invite.service';
import { InviteCodeSchema } from '@/features/team/validations/invite.validation';
import { pageMetadata } from '@/shared/utils/page-metadata';

export const generateMetadata = () => pageMetadata('invite');

type InvitePageProps = {
  params: Promise<{ code: string }>;
};

export default async function InvitePage({ params }: InvitePageProps) {
  const parsed = InviteCodeSchema.safeParse({ code: (await params).code });
  const result = parsed.success ? await getInvitePreviewService(parsed.data.code) : null;
  const preview = result && !('error' in result.data) ? result.data : null;

  return <AuthPageShell>{preview ? <InviteLanding preview={preview} /> : <InviteInvalid />}</AuthPageShell>;
}
