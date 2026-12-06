// @vitest-environment node
/**
 * Live check against the real Cloudinary account (no mocks). Skipped unless CLOUDINARY_URL is set and
 * CLOUDINARY_LIVE_TEST=1, so normal test runs and the pre-commit hook never touch the network.
 *
 *   CLOUDINARY_LIVE_TEST=1 npx vitest run src/shared/lib/cloudinary.live.spec.ts
 *
 * Everything goes into 75-challenge-club/test/<run id> and is deleted at the end.
 */
import { randomUUID } from 'node:crypto';

import { v2 as cloudinary } from 'cloudinary';
import { afterAll, describe, expect, it } from 'vitest';

import { cloudinaryClient } from '@/shared/lib/cloudinary';

const LIVE = Boolean(process.env.CLOUDINARY_URL) && process.env.CLOUDINARY_LIVE_TEST === '1';
const FOLDER = `75-challenge-club/test/${randomUUID()}`;
// 8×8 red PNG
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC';

const exists = async (publicId: string) =>
  cloudinary.api
    .resource(publicId, { type: 'authenticated', resource_type: 'image' })
    .then(() => true)
    .catch(() => false);

describe.skipIf(!LIVE)('cloudinary (live)', () => {
  afterAll(async () => {
    await cloudinaryClient.destroyFolder(FOLDER);
  });

  let first = '';
  let current = '';

  it('uploads a Day 1 photo as an authenticated asset in the right folder', async () => {
    const uploaded = await cloudinaryClient.upload(PNG, FOLDER);
    first = uploaded.publicId;
    current = first;
    expect(first.startsWith(`${FOLDER}/`)).toBe(true);
    expect(uploaded.secureUrl).toContain('/image/authenticated/');
    expect(await exists(first)).toBe(true);
  });

  it('serves it through the signed URL only', async () => {
    const signed = await fetch(cloudinaryClient.deliveryUrl(current));
    expect(signed.status).toBe(200);
    expect(signed.headers.get('content-type')).toMatch(/^image\//);
    const unsigned = cloudinary.url(current, { type: 'authenticated', resource_type: 'image', secure: true });
    expect([401, 403, 404]).toContain((await fetch(unsigned)).status);
  });

  it('public → private moves it to a new id and removes the old one', async () => {
    const moved = await cloudinaryClient.rotate(current, FOLDER);
    expect(moved.publicId).not.toBe(current);
    expect(moved.publicId.startsWith(`${FOLDER}/`)).toBe(true);
    expect(await exists(current)).toBe(false);
    expect(await exists(moved.publicId)).toBe(true);
    current = moved.publicId;
  });

  it('replaces the photo and deletes the previous file', async () => {
    const replacement = await cloudinaryClient.upload(PNG, FOLDER);
    await cloudinaryClient.destroy(current);
    expect(await exists(current)).toBe(false);
    expect(await exists(replacement.publicId)).toBe(true);
    current = replacement.publicId;
  });

  it('deletes a single photo', async () => {
    await cloudinaryClient.destroy(current);
    expect(await exists(current)).toBe(false);
  });

  it('account deletion removes every photo in the user folder', async () => {
    const a = await cloudinaryClient.upload(PNG, FOLDER);
    const b = await cloudinaryClient.upload(PNG, FOLDER);
    await cloudinaryClient.destroyFolder(FOLDER);
    expect(await exists(a.publicId)).toBe(false);
    expect(await exists(b.publicId)).toBe(false);
    expect(first).not.toBe('');
  });
});
