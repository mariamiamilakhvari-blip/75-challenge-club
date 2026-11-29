export type ImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export type ParsedImage = { mime: ImageMime; bytes: Buffer };

const DATA_URL_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

/** Reads the real type from the file's first bytes (the declared type can lie). */
export function detectImageType(bytes: Buffer): ImageMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Parses a base64 image data URL; null unless it is a JPEG, PNG or WEBP whose bytes match its declared type. */
export function parseImageDataUrl(dataUrl: string): ParsedImage | null {
  const match = DATA_URL_PATTERN.exec(dataUrl);
  if (!match) return null;
  const bytes = Buffer.from(match[2], 'base64');
  const mime = detectImageType(bytes);
  if (!mime || mime !== match[1]) return null;
  return { mime, bytes };
}
