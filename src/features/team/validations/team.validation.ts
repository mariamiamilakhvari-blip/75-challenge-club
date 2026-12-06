import { z } from 'zod';

// a Discover card: a person (user id) or a team (team id)
export const DiscoverTargetSchema = z.object({
  kind: z.enum(['person', 'team']),
  id: z.string().min(24).max(24),
});

export type DiscoverTargetType = z.infer<typeof DiscoverTargetSchema>;

export const ObjectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i);
