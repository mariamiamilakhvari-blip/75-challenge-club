import { z } from 'zod';

import { INVITE_CODE_LENGTH } from '@/shared/const/invite.const';

export const InviteCodeSchema = z.object({
  code: z.string().trim().toLowerCase().length(INVITE_CODE_LENGTH).regex(/^[a-z0-9]+$/),
});

export type InviteCodeType = z.infer<typeof InviteCodeSchema>;

// answer to "Leave your current team and join {name}'s team?"
export const InviteConfirmSchema = z.object({
  join: z.boolean(),
});

export type InviteConfirmType = z.infer<typeof InviteConfirmSchema>;
