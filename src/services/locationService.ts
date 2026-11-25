import { useEffect, useState } from 'react';
import {
  locations as staticLocations,
  type LocationCategory,
  type LocationEntry,
  type VerificationStatus,
} from '../data/locations';
import { getSupabaseClient } from '../lib/supabase';
import type { Database } from '../types/supabase';

type VillageLocationRow = Database['public']['Tables']['village_locations']['Row'];

function mapRowToLocationEntry(row: VillageLocationRow): LocationEntry {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    hindiName: row.hindi_name ?? undefined,
    category: row.category as LocationCategory,
    description: row.description,
    latitude: row.latitude,
    longitude: row.longitude,
    address: row.address,
    phone: row.phone,
    openingHours: row.opening_hours,
    image: row.image,
    fallbackTheme: row.fallback_theme as LocationEntry['fallbackTheme'],
    verified: row.verified,
    coordinateVerified: row.coordinate_verified,
    verificationStatus: row.verification_status as VerificationStatus,
    verificationNote: row.verification_note ?? undefined,
    googleMapsUrl: row.google_maps_url,
    highlights: row.highlights,
  };
}

/**
 * Fetches published village locations from Supabase when configured,
 * falling back to the local static directory if unavailable or empty.
 */
function mapCmsCategoryToLocationCategory(category: string): LocationCategory {
  if (category === 'मंदिर' || category === 'धार्मिक स्थल') {
    return 'Temples';
  }
  if (category === 'सरकारी संस्थान' || category === 'स्कूल एवं शिक्षा') {
    return 'Government';
  }
  return 'Important Places';
}

function mapCmsCategoryToTheme(
  category: string
): LocationEntry['fallbackTheme'] {
  if (category === 'मंदिर' || category === 'धार्मिक स्थल') return 'temple';
  if (category === 'सरकारी संस्थान' || category === 'स्कूल एवं शिक्षा') {
    return 'institution';
  }
  return 'village';
}

function resolveCmsImageUrl(path: string | null): string {
  if (!path) return '/images/bhalu-heritage-fallback.svg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  if (!supabaseUrl) return path;
  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/village-gallery/${path.replace(
    /^\/+/,
    ''
  )}`;
}

export async function fetchVillageLocations(): Promise<LocationEntry[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return staticLocations;
  }

  const [baseRes, cmsPlacesRes] = await Promise.all([
    supabase
      .from('village_locations')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase
      .from('village_places')
      .select('*')
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  const baseEntries: LocationEntry[] =
    !baseRes.error && baseRes.data && baseRes.data.length > 0
      ? baseRes.data.map(mapRowToLocationEntry)
      : staticLocations;

  if (cmsPlacesRes.error || !cmsPlacesRes.data || cmsPlacesRes.data.length === 0) {
    return baseEntries;
  }

  const cmsEntries: LocationEntry[] = cmsPlacesRes.data.map((place) => {
    const hasCoords = place.latitude !== null && place.longitude !== null;
    const mapsUrl = hasCoords
      ? `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${place.name}, ${place.village_area}, Jodhpur, Rajasthan`
        )}`;

    return {
      id: place.id,
      slug: place.slug,
      name: place.name,
      hindiName: place.name_hi ?? undefined,
      category: mapCmsCategoryToLocationCategory(place.category),
      description: place.description || place.short_description,
      latitude: place.latitude,
      longitude: place.longitude,
      address: place.address || `${place.village_area}, Tehsil Chamu, Jodhpur, Rajasthan`,
      phone: null,
      openingHours: null,
      image: resolveCmsImageUrl(place.featured_image),
      fallbackTheme: mapCmsCategoryToTheme(place.category),
      verified: true,
      coordinateVerified: hasCoords,
      verificationStatus: hasCoords ? 'verified' : 'preliminary',
      verificationNote: `Published via Village Admin CMS (${place.category})`,
      googleMapsUrl: mapsUrl,
      highlights: [
        place.category,
        place.village_area,
        ...(place.short_description ? [place.short_description] : []),
      ],
    };
  });

  const existingSlugs = new Set(cmsEntries.map((entry) => entry.slug));
  return [...cmsEntries, ...baseEntries.filter((entry) => !existingSlugs.has(entry.slug))];
}

/**
 * React hook that provides immediate static directory entries and hydrates
 * from Supabase `village_locations` in the background when configured.
 */
export function useVillageLocations(): LocationEntry[] {
  const [entries, setEntries] = useState<LocationEntry[]>(staticLocations);

  useEffect(() => {
    let active = true;
    fetchVillageLocations()
      .then((remoteEntries) => {
        if (active) {
          setEntries(remoteEntries);
        }
      })
      .catch(() => {
        // Keep static fallback entries on network errors
      });
    return () => {
      active = false;
    };
  }, []);

  return entries;
}
