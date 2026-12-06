// Browser-only helpers that turn a picked photo into a small JPEG data URL before upload.

const HEIC_TYPES = new Set(['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence']);
const HEIC_EXTENSION = /\.(heic|heif)$/i;
// lower quality steps, tried in order until the photo fits the byte limit
const JPEG_QUALITIES = [0.82, 0.72, 0.6, 0.5];

/** iPhone HEIC/HEIF photo (some browsers leave the type empty, so the name is checked too). */
export const isHeicFile = (file: { type: string; name: string }): boolean =>
  HEIC_TYPES.has(file.type.toLowerCase()) || HEIC_EXTENSION.test(file.name);

/** Anything that may be a photo: image/* or an untyped HEIC file. */
export const looksLikeImage = (file: { type: string; name: string }): boolean =>
  file.type.toLowerCase().startsWith('image/') || isHeicFile(file);

/** Approximate decoded byte size of a base64 data URL. */
export const dataUrlBytes = (dataUrl: string): number => Math.floor(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);

type Decoded = { source: CanvasImageSource; width: number; height: number; release: () => void };

async function decodeWithImageElement(file: File): Promise<Decoded> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('IMAGE_DECODE_FAILED');
  }
  return { source: image, width: image.naturalWidth, height: image.naturalHeight, release: () => URL.revokeObjectURL(url) };
}

async function decode(file: File): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    } catch {
      // older Safari: fall back to an <img> element
    }
  }
  return decodeWithImageElement(file);
}

/**
 * Shrinks a photo to at most `maxDimension` px on its longest side and re-encodes it as JPEG,
 * lowering quality until it fits `maxBytes`. Throws IMAGE_DECODE_FAILED when the browser can't read it
 * (for example HEIC outside Safari).
 */
export async function resizeImageToDataUrl(file: File, maxDimension: number, maxBytes = Infinity): Promise<string> {
  const image = await decode(file);
  try {
    if (!image.width || !image.height) throw new Error('IMAGE_DECODE_FAILED');
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('CANVAS_UNAVAILABLE');
    // transparent PNGs become white, not black, as JPEG
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image.source, 0, 0, canvas.width, canvas.height);

    let dataUrl = '';
    for (const quality of JPEG_QUALITIES) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrlBytes(dataUrl) <= maxBytes) break;
    }
    return dataUrl;
  } finally {
    image.release();
  }
}
