import { journeyRepository } from '@/features/journey/repository/journey.repository';
import { JourneyPhotoDocument } from '@/features/journey/schema/journey-photo.schema';
import { JourneyAttempt, JourneyPhoto, MyJourney, PublicJourneyPhoto, TodayJourney } from '@/features/journey/types/journey.types';
import { JourneyUploadType, JourneyVisibilityType } from '@/features/journey/validations/journey.validation';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { JOURNEY_PHOTO_MAX_BYTES, JourneyKind } from '@/shared/const/journey.const';
import { cloudinaryClient } from '@/shared/lib/cloudinary';
import { ServiceResult } from '@/shared/types/common';
import { parseImageDataUrl } from '@/shared/utils/image-data';
import { canAddJourneyPhoto, journeyFolder, journeyPrompt } from '@/shared/utils/journey';

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;
const NOT_FOUND = { data: { error: 'NOT_FOUND' }, status: 404 } as const;
const NOT_CONFIGURED = { data: { error: 'PHOTOS_NOT_CONFIGURED' }, status: 503 } as const;

/** Owner view: signed URL, private photos included. Never pass a private photo to anyone else. */
export function toJourneyPhoto(doc: JourneyPhotoDocument): JourneyPhoto {
  return {
    id: doc._id.toString(),
    kind: doc.kind as JourneyKind,
    attemptStart: doc.attemptStart,
    visibility: doc.visibility === 'public' ? 'public' : 'private',
    url: cloudinaryClient.deliveryUrl(doc.publicId),
  };
}

/** Groups photos by attempt, newest attempt first. */
export function groupByAttempt(docs: JourneyPhotoDocument[]): JourneyAttempt[] {
  const attempts = new Map<string, JourneyAttempt>();
  for (const doc of docs) {
    const attempt = attempts.get(doc.attemptStart) ?? { attemptStart: doc.attemptStart, start: null, finish: null };
    attempt[doc.kind === 'finish' ? 'finish' : 'start'] = toJourneyPhoto(doc);
    attempts.set(doc.attemptStart, attempt);
  }
  return [...attempts.values()].sort((a, b) => b.attemptStart.localeCompare(a.attemptStart));
}

type AttemptResult = { attemptStart: string; day: number } | { error: ServiceResult<never> };

async function loadAttempt(userId: string): Promise<AttemptResult> {
  const found = await profileRepository.findById(userId);
  if (!found) return { error: NOT_FOUND };
  if (!found.published || !found.streakStart) return { error: { data: { error: 'NOT_PUBLISHED' }, status: 403 } };
  const { user, day } = await syncStreak(found);
  return { attemptStart: user.streakStart ?? '', day };
}

async function loadOwnPhoto(userId: string, photoId: string): Promise<JourneyPhotoDocument | null> {
  if (!OBJECT_ID_PATTERN.test(photoId)) return null;
  const doc = await journeyRepository.findById(photoId);
  // someone else's photo is invisible, not forbidden
  return doc && doc.userId.toString() === userId ? doc : null;
}

export async function getMyJourneyService(userId: string): Promise<ServiceResult<MyJourney>> {
  const loaded = await loadAttempt(userId);
  if ('error' in loaded) return loaded.error;
  const { attemptStart, day } = loaded;

  const attempts = groupByAttempt(await journeyRepository.findByUser(userId));
  const current = attempts.find((a) => a.attemptStart === attemptStart) ?? { attemptStart, start: null, finish: null };
  return {
    data: {
      day,
      current,
      canAdd: { start: canAddJourneyPhoto('start', day), finish: canAddJourneyPhoto('finish', day) },
      history: attempts.filter((a) => a.attemptStart !== attemptStart),
    },
    status: 200,
  };
}

/** Today's optional photo step for the current attempt. */
export async function buildTodayJourney(userId: string, attemptStart: string, day: number): Promise<TodayJourney> {
  const docs = await journeyRepository.findByUserAndAttempt(userId, attemptStart);
  const start = docs.find((d) => d.kind === 'start');
  const finish = docs.find((d) => d.kind === 'finish');
  return {
    attemptId: attemptStart,
    prompt: cloudinaryClient.isConfigured ? journeyPrompt(day, { start: Boolean(start), finish: Boolean(finish) }) : null,
    start: start ? toJourneyPhoto(start) : null,
    finish: finish ? toJourneyPhoto(finish) : null,
  };
}

/** Adds (or replaces) the start/finish photo of the current attempt. */
export async function uploadJourneyPhotoService(userId: string, input: JourneyUploadType): Promise<ServiceResult<JourneyPhoto>> {
  if (!cloudinaryClient.isConfigured) return NOT_CONFIGURED;
  const loaded = await loadAttempt(userId);
  if ('error' in loaded) return loaded.error;
  const { attemptStart, day } = loaded;
  if (!canAddJourneyPhoto(input.kind, day)) return { data: { error: 'PHOTO_WINDOW_CLOSED' }, status: 409 };

  const image = parseImageDataUrl(input.photo);
  if (!image) return { data: { error: 'INVALID_IMAGE' }, status: 400 };
  if (image.bytes.length > JOURNEY_PHOTO_MAX_BYTES) return { data: { error: 'PHOTO_TOO_LARGE' }, status: 413 };

  const previous = await journeyRepository.findOne(userId, attemptStart, input.kind);
  const uploaded = await cloudinaryClient.upload(input.photo, journeyFolder(userId));
  const saved = await journeyRepository.upsert(userId, attemptStart, input.kind, { ...uploaded, visibility: input.visibility });
  if (!saved) return { data: { error: 'INTERNAL_ERROR' }, status: 500 };
  // replaced image: remove the old file once the new one is saved
  if (previous) await cloudinaryClient.destroy(previous.publicId);

  return { data: toJourneyPhoto(saved), status: previous ? 200 : 201 };
}

export async function setJourneyVisibilityService(
  userId: string,
  photoId: string,
  input: JourneyVisibilityType
): Promise<ServiceResult<JourneyPhoto>> {
  const doc = await loadOwnPhoto(userId, photoId);
  if (!doc) return NOT_FOUND;
  if (doc.visibility === input.visibility) return { data: toJourneyPhoto(doc), status: 200 };
  if (!cloudinaryClient.isConfigured) return NOT_CONFIGURED;

  // going private: move the image to a new id so links seen while it was public stop working
  const moved = input.visibility === 'private' ? await cloudinaryClient.rotate(doc.publicId, journeyFolder(userId)) : null;
  const updated = await journeyRepository.updateById(photoId, { visibility: input.visibility, ...(moved ?? {}) });
  if (!updated) return NOT_FOUND;
  return { data: toJourneyPhoto(updated), status: 200 };
}

export async function deleteJourneyPhotoService(userId: string, photoId: string): Promise<ServiceResult<{ deleted: boolean }>> {
  const doc = await loadOwnPhoto(userId, photoId);
  if (!doc) return NOT_FOUND;
  if (!cloudinaryClient.isConfigured) return NOT_CONFIGURED;
  await cloudinaryClient.destroy(doc.publicId);
  await journeyRepository.deleteById(photoId);
  return { data: { deleted: true }, status: 200 };
}

/** Public photos per user, for other people's views of a profile. Private photos never leave here. */
export async function publicJourneysFor(userIds: string[]): Promise<Map<string, PublicJourneyPhoto[]>> {
  const byUser = new Map<string, PublicJourneyPhoto[]>(userIds.map((id) => [id, []]));
  if (userIds.length === 0 || !cloudinaryClient.isConfigured) return byUser;
  const docs = await journeyRepository.findPublicByUsers(userIds);
  for (const doc of docs.filter((d) => d.visibility === 'public')) {
    byUser.get(doc.userId.toString())?.push({
      id: doc._id.toString(),
      kind: doc.kind as JourneyKind,
      attemptStart: doc.attemptStart,
      url: cloudinaryClient.deliveryUrl(doc.publicId),
    });
  }
  return byUser;
}

/**
 * Account deletion: removes every journey image from Cloudinary, then the records.
 * Returns false (and deletes nothing) when images exist but Cloudinary isn't configured.
 */
export async function deleteAllJourneyPhotos(userId: string): Promise<boolean> {
  const docs = await journeyRepository.findByUser(userId);
  if (!cloudinaryClient.isConfigured) {
    if (docs.length > 0) return false;
  } else {
    await Promise.all(docs.map((doc) => cloudinaryClient.destroy(doc.publicId)));
    await cloudinaryClient.destroyFolder(journeyFolder(userId));
  }
  await journeyRepository.deleteByUser(userId);
  return true;
}
