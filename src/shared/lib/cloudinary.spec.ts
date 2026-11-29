import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const config = vi.fn();
const upload = vi.fn();
const rename = vi.fn();
const destroy = vi.fn();
const deleteByPrefix = vi.fn();
const deleteFolder = vi.fn();
const url = vi.fn();

vi.mock('cloudinary', () => ({
  v2: {
    config,
    url,
    uploader: { upload, rename, destroy },
    api: { delete_resources_by_prefix: deleteByPrefix, delete_folder: deleteFolder },
  },
}));

const ENV = { ...process.env };

async function freshClient() {
  vi.resetModules();
  return (await import('@/shared/lib/cloudinary')).cloudinaryClient;
}

describe('cloudinary client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CLOUDINARY_URL = 'cloudinary://key123:sec%2Fret@democloud';
  });
  afterEach(() => {
    process.env = { ...ENV };
  });

  it('is configured only by a valid CLOUDINARY_URL', async () => {
    expect((await freshClient()).isConfigured).toBe(true);
    process.env.CLOUDINARY_URL = 'https://example.com';
    expect((await freshClient()).isConfigured).toBe(false);
    delete process.env.CLOUDINARY_URL;
    const client = await freshClient();
    expect(client.isConfigured).toBe(false);
    await expect(client.upload('data:', 'f')).rejects.toThrow('CLOUDINARY_NOT_CONFIGURED');
  });

  it('uploads server-side as an authenticated asset under an unguessable id in the folder', async () => {
    upload.mockResolvedValueOnce({ secure_url: 'https://res/x', public_id: 'folder/u/1' });
    const client = await freshClient();
    expect(await client.upload('data:image/jpeg;base64,AA', 'folder/u')).toEqual({ secureUrl: 'https://res/x', publicId: 'folder/u/1' });

    expect(config).toHaveBeenCalledWith({ cloud_name: 'democloud', api_key: 'key123', api_secret: 'sec/ret', secure: true });
    const [file, options] = upload.mock.calls[0];
    expect(file).toBe('data:image/jpeg;base64,AA');
    expect(options).toMatchObject({ type: 'authenticated', resource_type: 'image', asset_folder: 'folder/u', overwrite: false });
    expect(options.public_id).toMatch(/^folder\/u\/[0-9a-f-]{36}$/);
    expect(options.allowed_formats).toEqual(['jpg', 'png', 'webp']);
  });

  it('rotates an asset to a new id with CDN invalidation', async () => {
    rename.mockResolvedValueOnce({ secure_url: 'https://res/y', public_id: 'f/new' });
    const client = await freshClient();
    expect(await client.rotate('f/old', 'f')).toEqual({ secureUrl: 'https://res/y', publicId: 'f/new' });
    expect(rename).toHaveBeenCalledWith('f/old', expect.stringMatching(/^f\/[0-9a-f-]{36}$/), expect.objectContaining({ invalidate: true, type: 'authenticated' }));
  });

  it('destroys single assets and whole folders', async () => {
    deleteFolder.mockRejectedValueOnce(new Error('not found'));
    const client = await freshClient();
    await client.destroy('f/1');
    await client.destroyFolder('f/u');
    expect(destroy).toHaveBeenCalledWith('f/1', expect.objectContaining({ type: 'authenticated', invalidate: true }));
    expect(deleteByPrefix).toHaveBeenCalledWith('f/u/', expect.objectContaining({ type: 'authenticated' }));
    expect(deleteFolder).toHaveBeenCalledWith('f/u');
  });

  it('builds signed delivery URLs with auto format and quality', async () => {
    url.mockReturnValueOnce('https://res/signed');
    const client = await freshClient();
    expect(client.deliveryUrl('f/1')).toBe('https://res/signed');
    expect(url).toHaveBeenCalledWith('f/1', {
      type: 'authenticated',
      resource_type: 'image',
      sign_url: true,
      secure: true,
      transformation: [{ fetch_format: 'auto', quality: 'auto' }],
    });
  });
});
