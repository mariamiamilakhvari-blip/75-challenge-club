import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/journey/service/journey.service', () => ({
  setJourneyVisibilityService: vi.fn(),
  deleteJourneyPhotoService: vi.fn(),
}));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

import { deleteJourneyPhotoService, setJourneyVisibilityService } from '@/features/journey/service/journey.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { DELETE, PATCH } from './route';

const ctx = { params: Promise.resolve({ id: 'p1' }) };
const req = (method: string) => new NextRequest('http://localhost/api/journey/photos/p1', { method, body: method === 'PATCH' ? '{}' : null });

describe('/api/journey/photos/[id]', () => {
  beforeEach(() => vi.clearAllMocks());

  it('requires a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValue(null);
    expect((await PATCH(req('PATCH'), ctx)).status).toBe(401);
    expect((await DELETE(req('DELETE'), ctx)).status).toBe(401);
  });

  it('changes visibility through the service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { visibility: 'public' } } as never);
    vi.mocked(setJourneyVisibilityService).mockResolvedValueOnce({ data: { error: 'NOT_FOUND' }, status: 404 });
    expect((await PATCH(req('PATCH'), ctx)).status).toBe(404);
    expect(setJourneyVisibilityService).toHaveBeenCalledWith('me', 'p1', { visibility: 'public' });
  });

  it('deletes through the service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(deleteJourneyPhotoService).mockResolvedValueOnce({ data: { deleted: true }, status: 200 });
    expect((await DELETE(req('DELETE'), ctx)).status).toBe(200);
    expect(deleteJourneyPhotoService).toHaveBeenCalledWith('me', 'p1');
  });
});
