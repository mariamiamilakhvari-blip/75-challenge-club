import { z } from 'zod';

import { INVITE_CODE_LENGTH } from '@/shared/const/invite.const';

export const InviteCodeSchema = z.object({
  code: z.string().trim().toLowerCase().length(INVITE_CODE_LENGTH).regex(/^[a-z0-9]+$/),
});

export type InviteCodeType = z.infer<typeof InviteCodeSchema>;
