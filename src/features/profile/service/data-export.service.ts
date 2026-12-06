import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { journeyRepository } from '@/features/journey/repository/journey.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { DataExport } from '@/features/profile/types/profile.types';
import { planRepository } from '@/features/team/repository/plan.repository';
import { cloudinaryClient } from '@/shared/lib/cloudinary';
import { ServiceResult } from '@/shared/types/common';

const iso = (date: Date | null | undefined): string | null => (date ? new Date(date).toISOString() : null);

/**
 * Everything stored about the requester, as JSON. Only their own data: teammates' names, ids and
 * comments never appear (replies on others' plans are exported as text only).
 */
export async function exportMyDataService(userId: string, now: Date = new Date()): Promise<ServiceResult<DataExport>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const [checkIns, plans, replied, bonuses, photos] = await Promise.all([
    checkInRepository.findByUser(userId),
    planRepository.findByUser(userId),
    planRepository.findRepliedByUser(userId),
    bonusRepository.findByUser(userId),
    journeyRepository.findByUser(userId),
  ]);

  return {
    data: {
      exportedAt: now.toISOString(),
      account: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        signIn: user.passwordHash ? 'password' : 'google',
        age: user.age ?? null,
        city: user.city ?? '',
        interests: [...user.interests],
        timezone: user.timezone,
        language: user.language ?? '',
        createdAt: iso(user.createdAt),
        termsAcceptedAt: iso(user.termsAcceptedAt),
      },
      challenge: {
        challenges: user.challenges.map((c) => ({ key: c.key, title: c.title, days: [...c.days] })),
        published: user.published,
        streakStart: user.streakStart ?? '',
        celebrations: user.celebrations ?? true,
      },
      team: user.teamId ? { id: user.teamId.toString() } : null,
      subscription: {
        status: user.subscriptionStatus,
        plan: user.subscriptionPlan ?? '',
        periodEnd: iso(user.subscriptionPeriodEnd),
      },
      checkIns: checkIns.map((c) => ({ date: c.date, challengeKey: c.challengeKey, comment: c.comment ?? '', exception: c.exception })),
      plans: plans.map((p) => ({
        createdAt: iso(p.createdAt),
        challengeKey: p.challengeKey,
        place: p.place ?? '',
        when: p.when ?? '',
        activity: p.activity ?? '',
        book: p.book ?? '',
        author: p.author ?? '',
        note: p.note ?? '',
      })),
      planReplies: replied.flatMap((p) =>
        p.replies.filter((r) => r.userId.toString() === userId).map((r) => ({ createdAt: iso(r.createdAt), text: r.text }))
      ),
      bonuses: bonuses.map((b) => ({
        attemptStart: b.attemptStart,
        bonusKey: b.bonusKey,
        dates: [...b.dates],
        completedAt: iso(b.completedAt),
        comment: b.comment ?? '',
        reflection: b.reflection ?? '',
        letter: b.letter ?? '',
        goal: b.goal ?? '',
      })),
      journeyPhotos: photos.map((p) => ({
        kind: p.kind,
        attemptStart: p.attemptStart,
        visibility: p.visibility,
        createdAt: iso(p.createdAt),
        // the owner's own signed link; works while the photo exists
        url: cloudinaryClient.isConfigured ? cloudinaryClient.deliveryUrl(p.publicId) : null,
      })),
    },
    status: 200,
  };
}
