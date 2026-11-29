import { describe, expect, it } from 'vitest';

import { detectImageType, parseImageDataUrl } from '@/shared/utils/image-data';

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBPVP8 ')]);
const GIF = Buffer.from('GIF89a....');

const dataUrl = (mime: string, bytes: Buffer) => `data:${mime};base64,${bytes.toString('base64')}`;

describe('detectImageType', () => {
  it('recognises JPEG, PNG and WEBP by their first bytes', () => {
    expect(detectImageType(JPEG)).toBe('image/jpeg');
    expect(detectImageType(PNG)).toBe('image/png');
    expect(detectImageType(WEBP)).toBe('image/webp');
  });

  it('rejects anything else', () => {
    expect(detectImageType(GIF)).toBeNull();
    expect(detectImageType(Buffer.from([0xff]))).toBeNull();
  });
});

describe('parseImageDataUrl', () => {
  it('returns the bytes when the declared type matches the content', () => {
    expect(parseImageDataUrl(dataUrl('image/jpeg', JPEG))).toEqual({ mime: 'image/jpeg', bytes: JPEG });
    expect(parseImageDataUrl(dataUrl('image/webp', WEBP))?.mime).toBe('image/webp');
  });

  it('rejects a mismatched, unsupported or malformed data URL', () => {
    expect(parseImageDataUrl(dataUrl('image/png', JPEG))).toBeNull();
    expect(parseImageDataUrl(dataUrl('image/gif', GIF))).toBeNull();
    expect(parseImageDataUrl(dataUrl('image/jpeg', GIF))).toBeNull();
    expect(parseImageDataUrl('data:image/jpeg;base64,***')).toBeNull();
    expect(parseImageDataUrl('https://example.com/a.jpg')).toBeNull();
  });
});
