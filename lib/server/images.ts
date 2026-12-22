import 'server-only';
import sharp from 'sharp';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

/**
 * Decides the type from the decoded bytes (never the filename or browser MIME), then re-encodes.
 * Re-encoding drops EXIF/GPS and any trailing payload.
 */
export async function processPhoto(input: Buffer) {
  const invalid = () => new Error('ORD:invalid_image');
  if (!input.length || input.length > MAX_UPLOAD_BYTES) throw invalid();
  const magic = input[0] === 0xff && input[1] === 0xd8 ? 'jpeg' : input.subarray(1, 4).toString() === 'PNG' ? 'png'
    : input.subarray(0, 4).toString() === 'RIFF' && input.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
  if (!magic) throw invalid();
  try {
    const source = () => sharp(input, { limitInputPixels: 40_000_000, failOn: 'warning' });
    const meta = await source().metadata();
    const { width = 0, height = 0 } = meta;
    if (meta.format !== magic || (meta.pages ?? 1) > 1 || Math.min(width, height) < 200 || Math.max(width, height) > 8000 || Math.max(width, height) / Math.min(width, height) > 5) throw invalid();
    const full = await source().rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const thumb = await source().rotate().resize(480, 480, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toBuffer();
    return { full: full.data, thumb, width: full.info.width, height: full.info.height, bytes: full.data.length };
  } catch { throw invalid(); }
}
