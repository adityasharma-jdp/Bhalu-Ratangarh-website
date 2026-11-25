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

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function isBackendConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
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

/**
 * Submits community/contact entries to Supabase REST API if configured via
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or transparently handles
 * local browser preview storage without pretending server persistence.
 */
export async function submitVillageForm(payload: SubmissionPayload): Promise<SubmissionResult> {
  // Honeypot anti-spam check
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    throw new Error('Spam protection triggered. Submission rejected.');
  }

  const referenceId = `BR-${Date.now().toString(36).toUpperCase()}`;
  const timestamp = new Date().toISOString();

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/community_submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        reference_id: referenceId,
        kind: payload.kind,
        name: payload.name,
        contact: payload.contact,
        category: payload.category,
        place_name: payload.placeName ?? null,
        description: payload.description,
        attachment_name: payload.attachmentName ?? null,
        created_at: timestamp,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend rejected submission (${response.status}). Please try again or message us on Instagram.`);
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
    existing.unshift({ ...payload, referenceId, timestamp });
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
