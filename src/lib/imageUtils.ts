export const MAX_REALPICT_IMAGE_LENGTH = 200000;
const TARGET_COMPRESSED_DATA_URL_LENGTH = 145000;

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('drive.google.com')) {
      // Matches /file/d/<ID>/view or /file/d/<ID>
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
      if (fileMatch?.[1]) return fileMatch[1];

      // Matches /d/<ID>
      const dMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
      if (dMatch?.[1]) return dMatch[1];

      // Matches ?id=<ID> (open?id=..., uc?id=..., thumbnail?id=...)
      const queryId = parsed.searchParams.get('id');
      if (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId)) {
        return queryId;
      }
    }

    if (host.includes('googleusercontent.com')) {
      const lhMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
      if (lhMatch?.[1]) return lhMatch[1];
    }
  } catch {
    return null;
  }

  return null;
}

export function normalizeRealpictUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
  }

  return trimmed;
}

export function getImageCandidateUrls(rawUrl: string): string[] {
  const trimmed = rawUrl.trim();
  if (!trimmed) return [];

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return [
      `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`,
      `https://lh3.googleusercontent.com/d/${driveId}=w1200`,
      `https://drive.google.com/uc?export=view&id=${driveId}`,
    ];
  }

  return [trimmed];
}

const SAFE_RASTER_DATA_URL_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

export function isSafeImagePathOrUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > MAX_REALPICT_IMAGE_LENGTH) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  if (SAFE_RASTER_DATA_URL_REGEX.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('File foto tidak dapat dibaca. Gunakan format JPG, PNG, atau WebP.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('Format SVG tidak didukung untuk foto realpict. Gunakan JPG, PNG, atau WebP.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Ukuran file terlalu besar (maksimal 15 MB sebelum kompresi).');
  }

  const objectUrl = URL.createObjectURL(file);
  let img: HTMLImageElement;
  try {
    try {
      img = await loadImageElement(objectUrl);
    } catch {
      const rawDataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(rawDataUrl);
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) {
    throw new Error('Dimensi gambar tidak valid.');
  }

  const attempts: Array<{ maxDim: number; quality: number }> = [
    { maxDim: 1200, quality: 0.85 },
    { maxDim: 1000, quality: 0.78 },
    { maxDim: 800, quality: 0.72 },
    { maxDim: 640, quality: 0.62 },
    { maxDim: 480, quality: 0.55 },
  ];

  for (const { maxDim, quality } of attempts) {
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }

    // Fill white background before drawing so transparent PNGs convert cleanly to JPEG/WebP
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let encoded = canvas.toDataURL('image/webp', quality);
    if (!encoded.startsWith('data:image/webp')) {
      encoded = canvas.toDataURL('image/jpeg', quality);
    }

    if (encoded.length <= TARGET_COMPRESSED_DATA_URL_LENGTH) {
      return encoded;
    }
  }

  throw new Error('Foto masih terlalu besar setelah dikompresi. Gunakan foto dengan resolusi lebih kecil.');
}

export async function compressStoryThumbnailFileToDataUrl(
  file: File
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File thumbnail harus berupa gambar (JPG, PNG, atau WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error(
      'Format SVG tidak didukung untuk thumbnail. Gunakan JPG, PNG, atau WebP.'
    );
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(
      'Ukuran file terlalu besar (maksimal 15 MB sebelum kompresi).'
    );
  }

  const objectUrl = URL.createObjectURL(file);
  let img: HTMLImageElement;
  try {
    try {
      img = await loadImageElement(objectUrl);
    } catch {
      const rawDataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(rawDataUrl);
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) {
    throw new Error('Dimensi gambar thumbnail tidak valid.');
  }

  // Match 1080x1920 (9:16 Instagram Story) video frame exactly
  const targetRatio = 9 / 16;
  const sourceRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sWidth = width;
  let sHeight = height;

  if (sourceRatio > targetRatio) {
    sWidth = height * targetRatio;
    sx = (width - sWidth) / 2;
  } else if (sourceRatio < targetRatio) {
    sHeight = width / targetRatio;
    sy = (height - sHeight) / 2;
  }

  const attempts: Array<{ targetW: number; targetH: number; quality: number }> = [
    { targetW: 720, targetH: 1280, quality: 0.84 },
    { targetW: 540, targetH: 960, quality: 0.8 },
    { targetW: 450, targetH: 800, quality: 0.74 },
    { targetW: 360, targetH: 640, quality: 0.68 },
  ];

  for (const { targetW, targetH, quality } of attempts) {
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);

    let encoded = canvas.toDataURL('image/webp', quality);
    if (!encoded.startsWith('data:image/webp')) {
      encoded = canvas.toDataURL('image/jpeg', quality);
    }

    if (encoded.length <= TARGET_COMPRESSED_DATA_URL_LENGTH) {
      return encoded;
    }
  }

  throw new Error(
    'Thumbnail masih terlalu besar setelah dikompresi. Gunakan gambar dengan ukuran lebih kecil.'
  );
}

