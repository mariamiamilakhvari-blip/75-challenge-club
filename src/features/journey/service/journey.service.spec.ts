import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/journey/repository/journey.repository', () => ({
  journeyRepository: {
    findByUser: vi.fn(),
    findByUserAndAttempt: vi.fn(),
    findPublicByUsers: vi.fn(),
    findById: vi.fn(),
    findOne: vi.fn(),
    upsert: vi.fn(),
    updateById: vi.fn(),
    deleteById: vi.fn(),
    deleteByUser: vi.fn(),
  },
}));
vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { findById: vi.fn() } }));
vi.mock('@/features/profile/service/streak.service', () => ({ syncStreak: vi.fn() }));
vi.mock('@/shared/lib/cloudinary', () => ({
  cloudinaryClient: {
    isConfigured: true,
    upload: vi.fn(),
    rotate: vi.fn(),
    destroy: vi.fn(),
    destroyFolder: vi.fn(),
    deliveryUrl: vi.fn((id: string) => `signed:${id}`),
  },
}));

import { journeyRepository } from '@/features/journey/repository/journey.repository';
import {
  buildTodayJourney,
  deleteAllJourneyPhotos,
  deleteJourneyPhotoService,
  getMyJourneyService,
  publicJourneysFor,
  setJourneyVisibilityService,
  uploadJourneyPhotoService,
} from '@/features/journey/service/journey.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { cloudinaryClient } from '@/shared/lib/cloudinary';

const USER = 'a'.repeat(24);
const OTHER = 'b'.repeat(24);
const PHOTO = 'c'.repeat(24);
const START = '2026-11-01';
const FOLDER = `75-challenge-club/journey/${USER}`;
const JPEG = `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]).toString('base64')}`;
const oid = (id: string) => ({ toString: () => id });

const doc = (overrides: Record<string, unknown> = {}) =>
  ({
    _id: oid(PHOTO),
    userId: oid(USER),
    attemptStart: START,
    kind: 'start',
    publicId: `${FOLDER}/p1`,
    secureUrl: 'https://res/p1',
    visibility: 'private',
    ...overrides,
  }) as never;

function atDay(day: number, overrides: Record<string, unknown> = {}) {
  const user = { _id: oid(USER), published: true, streakStart: START, ...overrides } as never;
  vi.mocked(profileRepository.findById).mockResolvedValueOnce(user);
  vi.mocked(syncStreak).mockResolvedValueOnce({ user, today: START, day });
}

const client = cloudinaryClient as { isConfigured: boolean };

// early returns can leave queued one-off values behind
beforeEach(() => {
  vi.mocked(profileRepository.findById).mockReset();
  vi.mocked(syncStreak).mockReset();
});

describe('uploadJourneyPhotoService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.isConfigured = true;
    vi.mocked(cloudinaryClient.upload).mockResolvedValue({ secureUrl: 'https://res/new', publicId: `${FOLDER}/new` });
    vi.mocked(journeyRepository.upsert).mockImplementation(async (_u, attemptStart, kind, fields) => doc({ attemptStart, kind, ...fields }));
  });

  it('uploads into the user folder, private by default, for the current attempt', async () => {
    atDay(1);
    vi.mocked(journeyRepository.findOne).mockResolvedValueOnce(null);
    const result = await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: JPEG });

    expect(result.status).toBe(201);
    expect(cloudinaryClient.upload).toHaveBeenCalledWith(JPEG, FOLDER);
    expect(journeyRepository.upsert).toHaveBeenCalledWith(USER, START, 'start', {
      secureUrl: 'https://res/new',
      publicId: `${FOLDER}/new`,
      visibility: 'private',
    });
    expect(result.data).toMatchObject({ kind: 'start', visibility: 'private', url: `signed:${FOLDER}/new` });
  });

  it('replaces an existing photo and deletes the old image from Cloudinary', async () => {
    atDay(3);
    vi.mocked(journeyRepository.findOne).mockResolvedValueOnce(doc());
    const result = await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'public', photo: JPEG });
    expect(result.status).toBe(200);
    expect(cloudinaryClient.destroy).toHaveBeenCalledWith(`${FOLDER}/p1`);
  });

  it('closes the start photo after day 3 and opens the finish photo on day 75', async () => {
    atDay(4);
    expect((await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: JPEG })).status).toBe(409);
    atDay(74);
    expect((await uploadJourneyPhotoService(USER, { kind: 'finish', visibility: 'private', photo: JPEG })).data).toEqual({
      error: 'PHOTO_WINDOW_CLOSED',
    });
    atDay(75);
    vi.mocked(journeyRepository.findOne).mockResolvedValueOnce(null);
    expect((await uploadJourneyPhotoService(USER, { kind: 'finish', visibility: 'private', photo: JPEG })).status).toBe(201);
    expect(cloudinaryClient.upload).toHaveBeenCalledTimes(1);
  });

  it('rejects files that are not really JPEG/PNG/WEBP, and oversize files', async () => {
    atDay(1);
    const fake = `data:image/jpeg;base64,${Buffer.from('GIF89a').toString('base64')}`;
    expect((await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: fake })).status).toBe(400);

    atDay(1);
    const big = Buffer.alloc(5 * 1024 * 1024 + 1);
    big.set([0xff, 0xd8, 0xff]);
    const huge = `data:image/jpeg;base64,${big.toString('base64')}`;
    expect((await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: huge })).status).toBe(413);
    expect(cloudinaryClient.upload).not.toHaveBeenCalled();
  });

  it('needs a published profile and a configured Cloudinary', async () => {
    atDay(1, { published: false });
    expect((await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: JPEG })).status).toBe(403);
    client.isConfigured = false;
    expect((await uploadJourneyPhotoService(USER, { kind: 'start', visibility: 'private', photo: JPEG })).status).toBe(503);
  });
});

describe('visibility and delete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.isConfigured = true;
  });

  it("hides other people's photos (404) and ignores malformed ids", async () => {
    vi.mocked(journeyRepository.findById).mockResolvedValue(doc({ userId: oid(OTHER) }));
    expect((await setJourneyVisibilityService(USER, PHOTO, { visibility: 'public' })).status).toBe(404);
    expect((await deleteJourneyPhotoService(USER, PHOTO)).status).toBe(404);
    expect((await deleteJourneyPhotoService(USER, 'nope')).status).toBe(404);
    expect(journeyRepository.updateById).not.toHaveBeenCalled();
    expect(cloudinaryClient.destroy).not.toHaveBeenCalled();
  });

  it('makes a photo public without moving it', async () => {
    vi.mocked(journeyRepository.findById).mockResolvedValueOnce(doc());
    vi.mocked(journeyRepository.updateById).mockResolvedValueOnce(doc({ visibility: 'public' }));
    const result = await setJourneyVisibilityService(USER, PHOTO, { visibility: 'public' });
    expect(result.data).toMatchObject({ visibility: 'public' });
    expect(journeyRepository.updateById).toHaveBeenCalledWith(PHOTO, { visibility: 'public' });
    expect(cloudinaryClient.rotate).not.toHaveBeenCalled();
  });

  it('moves the image to a new id when made private, so old public links die', async () => {
    vi.mocked(journeyRepository.findById).mockResolvedValueOnce(doc({ visibility: 'public' }));
    vi.mocked(cloudinaryClient.rotate).mockResolvedValueOnce({ secureUrl: 'https://res/rot', publicId: `${FOLDER}/rot` });
    vi.mocked(journeyRepository.updateById).mockResolvedValueOnce(doc({ publicId: `${FOLDER}/rot` }));
    await setJourneyVisibilityService(USER, PHOTO, { visibility: 'private' });
    expect(cloudinaryClient.rotate).toHaveBeenCalledWith(`${FOLDER}/p1`, FOLDER);
    expect(journeyRepository.updateById).toHaveBeenCalledWith(PHOTO, {
      visibility: 'private',
      secureUrl: 'https://res/rot',
      publicId: `${FOLDER}/rot`,
    });
  });

  it('deletes the image from Cloudinary and the record', async () => {
    vi.mocked(journeyRepository.findById).mockResolvedValueOnce(doc());
    expect((await deleteJourneyPhotoService(USER, PHOTO)).data).toEqual({ deleted: true });
    expect(cloudinaryClient.destroy).toHaveBeenCalledWith(`${FOLDER}/p1`);
    expect(journeyRepository.deleteById).toHaveBeenCalledWith(PHOTO);
  });
});

describe('reading journeys', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.isConfigured = true;
  });

  it('splits the current attempt from earlier attempts (restart keeps history)', async () => {
    atDay(2, { streakStart: '2026-11-20' });
    vi.mocked(journeyRepository.findByUser).mockResolvedValueOnce([
      doc({ _id: oid('1'), attemptStart: '2026-11-20' }),
      doc({ _id: oid('2'), attemptStart: START, kind: 'finish' }),
      doc({ _id: oid('3'), attemptStart: START }),
    ]);
    const result = await getMyJourneyService(USER);
    expect(result.data).toMatchObject({
      day: 2,
      canAdd: { start: true, finish: false },
      current: { attemptStart: '2026-11-20', start: { id: '1' }, finish: null },
      history: [{ attemptStart: START, start: { id: '3' }, finish: { id: '2' } }],
    });
  });

  it("offers Today's start step on day 1 only while the photo is missing", async () => {
    vi.mocked(journeyRepository.findByUserAndAttempt).mockResolvedValueOnce([]);
    expect((await buildTodayJourney(USER, START, 1)).prompt).toBe('start');
    vi.mocked(journeyRepository.findByUserAndAttempt).mockResolvedValueOnce([doc(), doc({ kind: 'finish' })]);
    const done = await buildTodayJourney(USER, START, 75);
    expect(done.prompt).toBeNull();
    expect(done.start?.kind).toBe('start');
    expect(done.finish?.kind).toBe('finish');
  });

  it('never returns private photos to other users', async () => {
    vi.mocked(journeyRepository.findPublicByUsers).mockResolvedValueOnce([
      doc({ visibility: 'public', userId: oid(OTHER), publicId: 'pub' }),
      doc({ visibility: 'private', userId: oid(OTHER), publicId: 'priv' }),
    ]);
    const map = await publicJourneysFor([OTHER, USER]);
    expect(map.get(OTHER)).toEqual([{ id: PHOTO, kind: 'start', attemptStart: START, url: 'signed:pub' }]);
    expect(map.get(USER)).toEqual([]);
    expect(JSON.stringify([...map.values()])).not.toContain('priv');
  });
});

describe('deleteAllJourneyPhotos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.isConfigured = true;
  });

  it('removes every image, the folder and the records', async () => {
    vi.mocked(journeyRepository.findByUser).mockResolvedValueOnce([doc({ publicId: 'a' }), doc({ publicId: 'b' })]);
    expect(await deleteAllJourneyPhotos(USER)).toBe(true);
    expect(vi.mocked(cloudinaryClient.destroy).mock.calls.map(([id]) => id)).toEqual(['a', 'b']);
    expect(cloudinaryClient.destroyFolder).toHaveBeenCalledWith(FOLDER);
    expect(journeyRepository.deleteByUser).toHaveBeenCalledWith(USER);
  });

  it('refuses (keeps records) when images exist but Cloudinary is not configured', async () => {
    client.isConfigured = false;
    vi.mocked(journeyRepository.findByUser).mockResolvedValueOnce([doc()]);
    expect(await deleteAllJourneyPhotos(USER)).toBe(false);
    expect(journeyRepository.deleteByUser).not.toHaveBeenCalled();
  });
});
