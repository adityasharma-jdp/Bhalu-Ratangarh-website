const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DIMENSION = 1600;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `${file.name}: Only JPG, PNG, or WebP images are allowed.`;
  }
  if (file.size > MAX_RAW_BYTES) {
    return `${file.name}: Image must be 5 MB or smaller.`;
  }
  return null;
}

/**
 * Optimizes an uploaded image client-side (resizing oversized photos to max 1600px
 * and compressing to WebP/JPEG when beneficial). Falls back cleanly to the original
 * file in environments without Canvas support.
 */
export async function optimizeImageForUpload(file: File): Promise<File> {
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));

    if (scale === 1 && file.size <= 350 * 1024) {
      bitmap.close();
      return file;
    }

    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    const targetMime = file.type === 'image/png' ? 'image/webp' : file.type;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetMime, 0.85)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const ext = targetMime === 'image/webp' ? 'webp' : targetMime === 'image/png' ? 'png' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.${ext}`, { type: targetMime });
  } catch {
    return file;
  }
}

export function sanitizeUploadFileName(fileName: string): string {
  const cleaned = fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 80) || 'image.jpg';
}
