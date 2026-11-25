import { describe, it, expect, afterEach, vi } from 'vitest';
import { getSupabaseConfig, isSupabaseConfigured } from '../lib/supabase';
import { submitVillageForm } from '../services/submissionService';

const mockInsert = vi.fn();
const mockUpload = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: () => ({
      insert: mockInsert,
    }),
    storage: {
      from: () => ({
        upload: mockUpload,
      }),
    },
  })),
}));

describe('Supabase Integration Service', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    mockInsert.mockReset();
    mockUpload.mockReset();
  });

  it('detects Supabase configuration from publishable or legacy anon env vars', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://qdocsmuogemwbzndynns.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');

    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabaseConfig()).toEqual({
      url: 'https://qdocsmuogemwbzndynns.supabase.co',
      key: 'sb_publishable_test_key',
    });

    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('uploads optional image and inserts submission into Supabase', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://qdocsmuogemwbzndynns.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');

    mockUpload.mockResolvedValue({ data: { path: 'submissions/BR-1-photo.jpg' }, error: null });
    mockInsert.mockResolvedValue({ error: null });

    const photo = new File(['image-bytes'], 'temple-photo.jpg', { type: 'image/jpeg' });
    const result = await submitVillageForm({
      kind: 'photo-submission',
      name: 'Ramesh Choudhary',
      contact: '@ramesh',
      category: 'Temple / Religious Place',
      placeName: 'Radha Krishna Temple',
      description: 'Evening aarti photo from Radha Krishna Temple courtyard.',
      attachmentFile: photo,
      attachmentName: photo.name,
      attachmentSize: photo.size,
      attachmentType: photo.type,
    });

    expect(result.ok).toBe(true);
    expect(result.mode).toBe('supabase');
    expect(mockUpload).toHaveBeenCalledTimes(1);
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'photo-submission',
        name: 'Ramesh Choudhary',
        attachment_path: 'submissions/BR-1-photo.jpg',
        attachment_type: 'image/jpeg',
      })
    );
  });
});
