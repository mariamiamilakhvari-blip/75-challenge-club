import { describe, expect, it } from 'vitest';

import { dataUrlBytes, isHeicFile, looksLikeImage } from '@/shared/utils/image';

describe('isHeicFile', () => {
  it('detects HEIC/HEIF by type or by name', () => {
    expect(isHeicFile({ type: 'image/heic', name: 'IMG_0001.HEIC' })).toBe(true);
    expect(isHeicFile({ type: 'image/heif', name: 'photo' })).toBe(true);
    expect(isHeicFile({ type: '', name: 'IMG_0001.heic' })).toBe(true);
    expect(isHeicFile({ type: 'image/jpeg', name: 'IMG_0001.jpg' })).toBe(false);
  });
});

describe('looksLikeImage', () => {
  it('accepts image types and untyped HEIC files only', () => {
    expect(looksLikeImage({ type: 'image/png', name: 'a.png' })).toBe(true);
    expect(looksLikeImage({ type: '', name: 'a.HEIF' })).toBe(true);
    expect(looksLikeImage({ type: 'application/pdf', name: 'a.pdf' })).toBe(false);
    expect(looksLikeImage({ type: '', name: 'notes.txt' })).toBe(false);
  });
});

describe('dataUrlBytes', () => {
  it('estimates the decoded size of a base64 data URL', () => {
    const bytes = Buffer.alloc(3000, 7);
    expect(dataUrlBytes(`data:image/jpeg;base64,${bytes.toString('base64')}`)).toBe(3000);
  });
});
