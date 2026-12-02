import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/bonus/service/bonus-photo.service', () => ({ getBonusPhotoService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));

import { getBonusPhotoService } from '@/features/bonus/service/bonus-photo.service';
import { sessionReader } from '@/shared/lib/session';

import { GET } from './route';

const ID = 'd'.repeat(24);
const call = () => GET(new NextRequest(`http://localhost/api/bonuses/photos/${ID}`), { params: Promise.resolve({ id: ID }) });

describe('GET /api/bonuses/photos/[id]', () => {
  beforeEach(() => vi.clearAllMocks());

  it('requires a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
  });

  it('streams the image privately with nosniff', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(getBonusPhotoService).mockResolvedValueOnce({ data: { contentType: 'image/jpeg', data: Buffer.from('img') }, status: 200 });
    const res = await call();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(res.headers.get('cache-control')).toBe('private, max-age=86400');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(Buffer.from(await res.arrayBuffer()).toString()).toBe('img');
  });

  it('returns 404 for photos the viewer may not see', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(getBonusPhotoService).mockResolvedValueOnce({ data: { error: 'NOT_FOUND' }, status: 404 });
    expect((await call()).status).toBe(404);
  });
});
