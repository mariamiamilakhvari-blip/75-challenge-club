import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { ServiceResult } from '@/shared/types/common';

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;

export async function getBonusPhotoService(
  viewerId: string,
  photoId: string
): Promise<ServiceResult<{ contentType: string; data: Buffer }>> {
  if (!OBJECT_ID_PATTERN.test(photoId)) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const photo = await bonusRepository.findPhoto(photoId);
  if (!photo) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const ownerId = photo.userId.toString();
  if (ownerId !== viewerId) {
    const [viewer, owner] = await Promise.all([profileRepository.findById(viewerId), profileRepository.findById(ownerId)]);
    const sameTeam = Boolean(viewer?.teamId && owner?.teamId && viewer.teamId.toString() === owner.teamId.toString());
    // other people's photos are invisible, not forbidden
    if (!sameTeam) return { data: { error: 'NOT_FOUND' }, status: 404 };
  }
  return { data: { contentType: photo.contentType, data: Buffer.from(photo.data) }, status: 200 };
}
