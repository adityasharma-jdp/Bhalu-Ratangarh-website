import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  ArrowLeft,
  Share2,
  Check,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { VillageMediaImage } from '../components/cards/VillageMediaCard';
import { VerificationBadge } from '../components/cards/DirectoryCard';
import { type LocationEntry } from '../data/locations';
import { villageAreasData } from '../data/areas';
import { useVillageLocations } from '../services/locationService';
import { sharePage } from '../utils/share';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getSupabaseClient, resolveGalleryImageUrl } from '../lib/supabase';
import type { PlaceImageRow } from '../services/cmsService';

function findEntryBySlug(
  locations: LocationEntry[],
  slug: string | undefined
): LocationEntry | null {
  if (!slug) return null;
  const direct = locations.find((l) => l.slug === slug);
  if (direct) return direct;

  const area = villageAreasData.find((a) => a.slug === slug);
  if (area) {
    return {
      id: area.id,
      slug: area.slug,
      name: area.name,
      hindiName: area.hindiName,
      category: 'Village Areas',
      description: `${area.description} (${area.administrativeStatus})`,
      latitude: area.latitude,
      longitude: area.longitude,
      address: `${area.name}, Chamu Region, Jodhpur, Rajasthan`,
      phone: null,
      openingHours: null,
      image: '/assets/village/bhalu-ratangarh-panoramic.jpg',
      fallbackTheme: 'area',
      verified: area.verified,
      coordinateVerified: area.coordinateVerified,
      verificationStatus: area.verified ? 'verified' : 'preliminary',
      verificationNote: area.notes,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${area.name} Bhalu Ratangarh Chamu Jodhpur Rajasthan`
      )}`,
      highlights: [area.administrativeStatus],
    };
  }
  return null;
}

export default function DirectoryDetail() {
  const { slug } = useParams();
  const locations = useVillageLocations();
  const entry = findEntryBySlug(locations, slug);
  const [copied, setCopied] = useState(false);
  const [placePhotos, setPlacePhotos] = useState<PlaceImageRow[]>([]);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseClient();
    const isUuid = Boolean(
      entry?.id &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(entry.id)
    );
    if (!supabase || !entry || !isUuid) {
      setPlacePhotos([]);
      return;
    }

    supabase
      .from('place_images')
      .select('*')
      .eq('place_id', entry.id)
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (active && data) {
          setPlacePhotos(data);
        }
      });

    return () => {
      active = false;
    };
  }, [entry?.id]);

  useDocumentTitle(
    entry ? entry.name : 'Place Not Found',
    entry?.description ?? 'Directory entry for Bhalu Ratangarh Digital Village.'
  );

  if (!entry) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#702B32]">Place Not Found</h1>
        <p className="mt-2 text-sm text-[#30251F]/80">
          This village directory entry could not be found.
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Village Directory
        </Link>
      </div>
    );
  }

  const handleShare = async () => {
    const res = await sharePage(entry.name, entry.description);
    if (res === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div>
      <PageHeaderBanner
        eyebrow={entry.category}
        title={entry.name}
        hindiSubtitle={entry.hindiName}
        description={entry.description}
        breadcrumbs={[
          { label: 'Explore', to: '/explore' },
          { label: entry.name },
        ]}
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="folk-card overflow-hidden rounded-3xl">
            <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]">
              <div className="min-w-0 w-full overflow-hidden bg-[#EAD8B5]">
                <VillageMediaImage
                  src={entry.image}
                  alt={entry.name}
                  theme={entry.fallbackTheme}
                  label={entry.category}
                  aspectClass="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[340px]"
                />
              </div>

              <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8">
                <div className="min-w-0">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <VerificationBadge
                      status={entry.verificationStatus}
                      coordinateVerified={entry.coordinateVerified}
                    />
                  </div>

                  {entry.verificationNote && (
                    <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#D9A441]/70 bg-[#FFF7E8] p-3 text-xs text-[#702B32]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{entry.verificationNote}</span>
                    </div>
                  )}

                  <dl className="space-y-3 text-sm text-[#30251F]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B85C38]" />
                      <div>
                        <dt className="text-xs font-bold uppercase text-[#702B32]">Address</dt>
                        <dd>{entry.address}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B85C38]" />
                      <div>
                        <dt className="text-xs font-bold uppercase text-[#702B32]">Contact</dt>
                        <dd>{entry.phone ?? 'Not yet verified by owner'}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B85C38]" />
                      <div>
                        <dt className="text-xs font-bold uppercase text-[#702B32]">Hours</dt>
                        <dd>{entry.openingHours ?? 'Pending local confirmation'}</dd>
                      </div>
                    </div>
                  </dl>

                  {entry.highlights && entry.highlights.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {entry.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-full border border-[#DFC89F] bg-[#FFF7E8] px-3 py-1 text-xs font-medium text-[#30251F]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#EAD8B5] pt-5">
                  <a
                    href={entry.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2.5 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#D9A441]" />
                    {entry.coordinateVerified ? 'Get Directions' : 'Find on Google Maps'}
                  </a>

                  <Link
                    to="/community"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#702B32] bg-[#FFF7E8] px-4 py-2.5 text-xs font-semibold text-[#702B32] hover:bg-[#EAD8B5]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Suggest Update / GPS
                  </Link>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-4 py-2.5 text-xs font-semibold text-[#30251F]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#77805B]" /> : <Share2 className="h-3.5 w-3.5" />}
                    {copied ? 'Link Copied' : 'Share'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {placePhotos.length > 0 && (
            <div className="mt-8 rounded-2xl border border-[#D9A441]/50 bg-[#FFFDF8] p-6">
              <h2 className="font-display text-lg font-bold text-[#702B32]">
                Additional Place Photographs ({placePhotos.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {placePhotos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-[#EAD8B5] bg-white"
                  >
                    <img
                      src={resolveGalleryImageUrl(photo.image_path)}
                      alt={photo.caption ?? entry.name}
                      className="h-48 w-full object-cover"
                    />
                    {photo.caption && (
                      <figcaption className="px-3 py-2 text-xs text-[#6B5449]">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#702B32] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Village Directory
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
