import {
  getSupabaseClient,
  VILLAGE_GALLERY_BUCKET,
} from '../lib/supabase';
import type { Database, Json } from '../types/supabase';
import {
  optimizeImageForUpload,
  sanitizeUploadFileName,
  validateImageFile,
} from '../utils/imageOptimizer';

export type GalleryRow = Database['public']['Tables']['village_gallery']['Row'];
export type PlaceRow = Database['public']['Tables']['village_places']['Row'];
export type PlaceImageRow = Database['public']['Tables']['place_images']['Row'];
export type VillageInfoRow = Database['public']['Tables']['village_info']['Row'];
export type ActivityLogRow = Database['public']['Tables']['admin_activity_logs']['Row'];
export type CommunitySubmissionRow = Database['public']['Tables']['community_submissions']['Row'];

export type GalleryCmsCategory =
  | 'Village Life'
  | 'Temples'
  | 'Shops & Markets'
  | 'Festivals & Culture'
  | 'Landscapes';

export const GALLERY_CMS_CATEGORIES: GalleryCmsCategory[] = [
  'Village Life',
  'Temples',
  'Shops & Markets',
  'Festivals & Culture',
  'Landscapes',
];

export type PlaceCmsCategory =
  | 'धार्मिक स्थल'
  | 'मंदिर'
  | 'ऐतिहासिक स्थल'
  | 'पर्यटन स्थल'
  | 'स्कूल एवं शिक्षा'
  | 'सरकारी संस्थान'
  | 'सार्वजनिक स्थान'
  | 'अन्य';

export const PLACE_CMS_CATEGORIES: PlaceCmsCategory[] = [
  'धार्मिक स्थल',
  'मंदिर',
  'ऐतिहासिक स्थल',
  'पर्यटन स्थल',
  'स्कूल एवं शिक्षा',
  'सरकारी संस्थान',
  'सार्वजनिक स्थान',
  'अन्य',
];

export interface PlaceWithImages extends PlaceRow {
  images: PlaceImageRow[];
}

export interface DashboardOverviewData {
  totalImages: number;
  publishedPlaces: number;
  draftPlaces: number;
  pendingSubmissions: number;
  recentPlaces: PlaceRow[];
  recentLogs: ActivityLogRow[];
}

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured in this environment.');
  }
  return supabase;
}

export function slugifyPlaceName(name: string): string {
  const ascii = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Date.now().toString(36).slice(-4);
  return `${ascii || 'bhalu-place'}-${suffix}`;
}

export async function logAdminActivity(
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, Json> = {}
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    await supabase.from('admin_activity_logs').insert({
      admin_id: userData.user.id,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
  } catch {
    // Non-blocking audit trail
  }
}

async function uploadToVillageBucket(folder: string, file: File): Promise<string> {
  const validationErr = validateImageFile(file);
  if (validationErr) {
    throw new Error(validationErr);
  }

  const supabase = requireClient();
  const optimized = await optimizeImageForUpload(file);
  const uniqueId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${folder}/${uniqueId}-${sanitizeUploadFileName(optimized.name)}`;

  const { data, error } = await supabase.storage
    .from(VILLAGE_GALLERY_BUCKET)
    .upload(path, optimized, {
      contentType: optimized.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error || !data) {
    throw new Error(error?.message ?? `Failed to upload ${file.name}.`);
  }

  return data.path;
}

// ---------- Dashboard Overview ----------

export async function getAdminDashboardOverview(): Promise<DashboardOverviewData> {
  const supabase = requireClient();

  const [galleryRes, placesRes, subsRes, logsRes] = await Promise.all([
    supabase.from('village_gallery').select('id', { count: 'exact', head: true }),
    supabase
      .from('village_places')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('community_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10),
  ]);

  if (placesRes.error) {
    throw new Error(placesRes.error.message);
  }

  const allPlaces = placesRes.data ?? [];
  const publishedPlaces = allPlaces.filter((p) => p.is_published).length;
  const draftPlaces = allPlaces.length - publishedPlaces;

  return {
    totalImages: galleryRes.count ?? 0,
    publishedPlaces,
    draftPlaces,
    pendingSubmissions: subsRes.count ?? 0,
    recentPlaces: allPlaces.slice(0, 5),
    recentLogs: logsRes.data ?? [],
  };
}

// ---------- Village Gallery CMS ----------

export async function listPublishedGallery(): Promise<GalleryRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('village_gallery')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data;
}

export async function listAdminGallery(): Promise<GalleryRow[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('village_gallery')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export interface GalleryUploadMetadata {
  title: string;
  hindiTitle?: string;
  description: string;
  category: GalleryCmsCategory;
  locationName?: string;
  capturedDate?: string;
  isPublished: boolean;
}

export async function uploadGalleryImages(
  files: File[],
  metadata: GalleryUploadMetadata,
  onProgress?: (completed: number, total: number, currentFile: string) => void
): Promise<GalleryRow[]> {
  const supabase = requireClient();
  const created: GalleryRow[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(i, files.length, file.name);

    const imagePath = await uploadToVillageBucket('gallery', file);
    const title =
      files.length > 1 ? `${metadata.title.trim()} (${i + 1})` : metadata.title.trim();

    const { data, error } = await supabase
      .from('village_gallery')
      .insert({
        title,
        hindi_title: metadata.hindiTitle?.trim() || null,
        description: metadata.description.trim(),
        category: metadata.category,
        image_path: imagePath,
        location_name: metadata.locationName?.trim() || null,
        captured_date: metadata.capturedDate || null,
        is_published: metadata.isPublished,
      })
      .select('*')
      .single();

    if (error || !data) {
      await supabase.storage.from(VILLAGE_GALLERY_BUCKET).remove([imagePath]);
      throw new Error(error?.message ?? `Failed to save gallery metadata for ${file.name}.`);
    }

    created.push(data);
    await logAdminActivity('upload_gallery_image', 'village_gallery', data.id, {
      title: data.title,
      published: data.is_published,
    });
    onProgress?.(i + 1, files.length, file.name);
  }

  return created;
}

export async function updateGalleryItem(
  id: string,
  patch: Database['public']['Tables']['village_gallery']['Update']
): Promise<GalleryRow> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('village_gallery')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to update gallery item.');
  }

  await logAdminActivity('update_gallery_image', 'village_gallery', id, {
    title: data.title,
    is_published: data.is_published,
  });

  return data;
}

export async function deleteGalleryItem(id: string, imagePath: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('village_gallery').delete().eq('id', id);
  if (error) throw new Error(error.message);

  if (imagePath && !imagePath.startsWith('http') && !imagePath.startsWith('/')) {
    await supabase.storage.from(VILLAGE_GALLERY_BUCKET).remove([imagePath]);
  }

  await logAdminActivity('delete_gallery_image', 'village_gallery', id, { image_path: imagePath });
}

// ---------- Village Places CMS ----------

export async function listPublishedPlaces(): Promise<PlaceWithImages[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data: places, error } = await supabase
    .from('village_places')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error || !places || places.length === 0) return [];

  const placeIds = places.map((p) => p.id);
  const { data: imgs } = await supabase
    .from('place_images')
    .select('*')
    .in('place_id', placeIds)
    .order('sort_order', { ascending: true });

  return places.map((p) => ({
    ...p,
    images: (imgs ?? []).filter((img) => img.place_id === p.id),
  }));
}

export async function listAdminPlaces(): Promise<PlaceWithImages[]> {
  const supabase = requireClient();
  const { data: places, error } = await supabase
    .from('village_places')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  if (!places || places.length === 0) return [];

  const { data: imgs } = await supabase
    .from('place_images')
    .select('*')
    .order('sort_order', { ascending: true });

  return places.map((p) => ({
    ...p,
    images: (imgs ?? []).filter((img) => img.place_id === p.id),
  }));
}

export interface PlaceFormInput {
  name: string;
  nameHi?: string;
  category: PlaceCmsCategory;
  shortDescription: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  villageArea: string;
  isPublished: boolean;
  isFeatured: boolean;
  files?: File[];
  featuredFileIndex?: number;
}

export async function createPlaceWithImages(
  input: PlaceFormInput,
  onProgress?: (completed: number, total: number) => void
): Promise<PlaceWithImages> {
  const supabase = requireClient();
  const files = input.files ?? [];
  const uploadedPaths: string[] = [];

  try {
    for (let i = 0; i < files.length; i++) {
      onProgress?.(i, files.length);
      const path = await uploadToVillageBucket('places', files[i]);
      uploadedPaths.push(path);
      onProgress?.(i + 1, files.length);
    }

    const featuredIdx =
      input.featuredFileIndex !== undefined &&
      input.featuredFileIndex >= 0 &&
      input.featuredFileIndex < uploadedPaths.length
        ? input.featuredFileIndex
        : 0;

    const featuredImage = uploadedPaths[featuredIdx] ?? null;

    const { data: place, error } = await supabase
      .from('village_places')
      .insert({
        slug: slugifyPlaceName(input.name),
        name: input.name.trim(),
        name_hi: input.nameHi?.trim() || null,
        category: input.category,
        short_description: input.shortDescription.trim(),
        description: input.description.trim(),
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address.trim(),
        village_area: input.villageArea.trim() || 'Bhalu Ratangarh',
        featured_image: featuredImage,
        is_published: input.isPublished,
        is_featured: input.isFeatured,
      })
      .select('*')
      .single();

    if (error || !place) {
      throw new Error(error?.message ?? 'Failed to save place.');
    }

    let createdImages: PlaceImageRow[] = [];
    if (uploadedPaths.length > 0) {
      const { data: imgRows, error: imgError } = await supabase
        .from('place_images')
        .insert(
          uploadedPaths.map((imagePath, idx) => ({
            place_id: place.id,
            image_path: imagePath,
            caption: `${place.name} photo ${idx + 1}`,
            sort_order: idx,
          }))
        )
        .select('*');

      if (imgError) {
        throw new Error(imgError.message);
      }
      createdImages = imgRows ?? [];
    }

    await logAdminActivity('create_place', 'village_places', place.id, {
      name: place.name,
      category: place.category,
      is_published: place.is_published,
    });

    return { ...place, images: createdImages };
  } catch (err) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from(VILLAGE_GALLERY_BUCKET).remove(uploadedPaths);
    }
    throw err;
  }
}

export async function updatePlace(
  id: string,
  patch: Database['public']['Tables']['village_places']['Update'],
  newFiles: File[] = []
): Promise<PlaceWithImages> {
  const supabase = requireClient();
  const uploadedPaths: string[] = [];

  for (const file of newFiles) {
    const path = await uploadToVillageBucket('places', file);
    uploadedPaths.push(path);
  }

  const finalPatch = { ...patch };
  if (!finalPatch.featured_image && uploadedPaths.length > 0) {
    finalPatch.featured_image = uploadedPaths[0];
  }

  const { data: place, error } = await supabase
    .from('village_places')
    .update(finalPatch)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !place) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from(VILLAGE_GALLERY_BUCKET).remove(uploadedPaths);
    }
    throw new Error(error?.message ?? 'Failed to update place.');
  }

  if (uploadedPaths.length > 0) {
    await supabase.from('place_images').insert(
      uploadedPaths.map((imagePath, idx) => ({
        place_id: id,
        image_path: imagePath,
        caption: `${place.name} photo`,
        sort_order: 100 + idx,
      }))
    );
  }

  const { data: imgs } = await supabase
    .from('place_images')
    .select('*')
    .eq('place_id', id)
    .order('sort_order', { ascending: true });

  await logAdminActivity('update_place', 'village_places', id, {
    name: place.name,
    is_published: place.is_published,
  });

  return { ...place, images: imgs ?? [] };
}

export async function deletePlace(id: string, imagePaths: string[]): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('village_places').delete().eq('id', id);
  if (error) throw new Error(error.message);

  const storagePaths = imagePaths.filter(
    (p) => p && !p.startsWith('http://') && !p.startsWith('https://') && !p.startsWith('/')
  );
  if (storagePaths.length > 0) {
    await supabase.storage.from(VILLAGE_GALLERY_BUCKET).remove(storagePaths);
  }

  await logAdminActivity('delete_place', 'village_places', id, {});
}

// ---------- Village Information CMS ----------

export async function listVillageInfo(includeDrafts = false): Promise<VillageInfoRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from('village_info')
    .select('*')
    .order('sort_order', { ascending: true });

  if (!includeDrafts) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data;
}

export async function upsertVillageInfoSection(
  section: Database['public']['Tables']['village_info']['Insert']
): Promise<VillageInfoRow> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('village_info')
    .upsert(section, { onConflict: 'id' })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to save village information section.');
  }

  await logAdminActivity('upsert_village_info', 'village_info', data.id, {
    title: data.title,
    is_published: data.is_published,
  });

  return data;
}

export async function deleteVillageInfoSection(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('village_info').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminActivity('delete_village_info', 'village_info', id, {});
}

// ---------- Community Submissions Moderation ----------

export async function listCommunitySubmissions(): Promise<CommunitySubmissionRow[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('community_submissions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateSubmissionStatus(
  id: string,
  status: 'pending' | 'reviewed' | 'approved' | 'archived'
): Promise<CommunitySubmissionRow> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('community_submissions')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to update submission status.');
  await logAdminActivity('update_submission_status', 'community_submissions', id, { status });
  return data;
}
