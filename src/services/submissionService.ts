import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export type SubmissionKind =
  | 'new-place'
  | 'photo-submission'
  | 'village-info'
  | 'correction'
  | 'collaboration'
  | 'contact';

export interface SubmissionPayload {
  kind: SubmissionKind;
  name: string;
  contact: string;
  category: string;
  placeName?: string;
  description: string;
  attachmentFile?: File | null;
  attachmentName?: string;
  attachmentSize?: number;
  attachmentType?: string;
  honeypot?: string;
}

export interface SubmissionResult {
  ok: boolean;
  mode: 'supabase' | 'local-preview';
  message: string;
  referenceId: string;
  timestamp: string;
}

const COMMUNITY_UPLOADS_BUCKET = 'community-uploads';

export function isBackendConfigured(): boolean {
  return isSupabaseConfigured();
}

export function validateAttachment(file: File | null): string | null {
  if (!file) return null;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return 'Please upload a valid JPG, PNG, or WebP image file.';
  }
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxBytes) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return null;
}

function sanitizeStorageFileName(fileName: string): string {
  const cleaned = fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 80) || 'upload.jpg';
}

/**
 * Submits community/contact entries to Supabase (`community_submissions` table and
 * optional `community-uploads` Storage bucket) if configured, or transparently handles
 * local browser preview storage without pretending server persistence.
 */
export async function submitVillageForm(payload: SubmissionPayload): Promise<SubmissionResult> {
  // Honeypot anti-spam check
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    throw new Error('Spam protection triggered. Submission rejected.');
  }

  const fileError = validateAttachment(payload.attachmentFile ?? null);
  if (fileError) {
    throw new Error(fileError);
  }

  const referenceId = `BR-${Date.now().toString(36).toUpperCase()}`;
  const timestamp = new Date().toISOString();
  const supabase = getSupabaseClient();

  if (supabase) {
    let attachmentPath: string | null = null;

    if (payload.attachmentFile) {
      const safeName = sanitizeStorageFileName(payload.attachmentFile.name);
      const storagePath = `submissions/${referenceId}-${safeName}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(COMMUNITY_UPLOADS_BUCKET)
        .upload(storagePath, payload.attachmentFile, {
          contentType: payload.attachmentFile.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(
          `Photo upload failed (${uploadError.message}). Please try again without the photo or message us on Instagram.`
        );
      }

      attachmentPath = uploadData.path;
    }

    const { error } = await supabase.from('community_submissions').insert({
      reference_id: referenceId,
      kind: payload.kind,
      name: payload.name,
      contact: payload.contact,
      category: payload.category,
      place_name: payload.placeName ?? null,
      description: payload.description,
      attachment_name: payload.attachmentName ?? payload.attachmentFile?.name ?? null,
      attachment_path: attachmentPath,
      attachment_size: payload.attachmentSize ?? payload.attachmentFile?.size ?? null,
      attachment_type: payload.attachmentType ?? payload.attachmentFile?.type ?? null,
      created_at: timestamp,
    });

    if (error) {
      throw new Error(
        `Backend rejected submission (${error.message}). Please try again or message us on Instagram.`
      );
    }

    return {
      ok: true,
      mode: 'supabase',
      message: 'Your submission has been permanently saved to the village database.',
      referenceId,
      timestamp,
    };
  }

  // Transparent demo / local-only fallback when backend env credentials are not configured
  try {
    const existingRaw = localStorage.getItem('br_demo_submissions');
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    const { attachmentFile: _ignoredFile, ...serializablePayload } = payload;
    existing.unshift({ ...serializablePayload, referenceId, timestamp });
    localStorage.setItem('br_demo_submissions', JSON.stringify(existing.slice(0, 25)));
  } catch {
    // Ignore storage quota issues
  }

  return {
    ok: true,
    mode: 'local-preview',
    message:
      'Demo Mode (Backend not configured): Saved locally in your browser preview only — NOT saved on a remote server. To send directly to the village team now, use Instagram DM.',
    referenceId,
    timestamp,
  };
}
