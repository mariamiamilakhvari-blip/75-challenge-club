import { z } from 'zod';

import { milestoneFor } from '@/shared/utils/celebration';

export const MilestoneSeenSchema = z.object({
  day: z.number().int().refine((day) => milestoneFor(day) !== null),
});

export type MilestoneSeenType = z.infer<typeof MilestoneSeenSchema>;
