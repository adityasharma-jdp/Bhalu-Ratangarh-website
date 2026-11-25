import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { GalleryCategory, galleryPhotos, GalleryPhoto } from '../../data/gallery';
import { VillageMediaImage } from '../cards/VillageMediaCard';
import {
  listPublishedGallery,
  type GalleryRow,
} from '../../services/cmsService';
import { resolveGalleryImageUrl } from '../../lib/supabase';

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Village Life',
  'Temples',
  'Shops & Markets',
  'Festivals & Culture',
  'Landscapes',
];

function mapCmsPhoto(row: GalleryRow): GalleryPhoto {
  const validCategories: Array<Exclude<GalleryCategory, 'All'>> = [
    'Village Life',
    'Temples',
    'Shops & Markets',
    'Festivals & Culture',
    'Landscapes',
  ];
  const category = validCategories.includes(row.category as Exclude<GalleryCategory, 'All'>)
    ? (row.category as Exclude<GalleryCategory, 'All'>)
    : 'Village Life';

  return {
    id: row.id,
    title: row.title,
    hindiTitle: row.hindi_title ?? '',
    category,
    src: resolveGalleryImageUrl(row.image_path),
    alt: row.title,
    caption: row.location_name
      ? `${row.description} (${row.location_name})`
      : row.description,
    aspectRatio: '4/3',
    fallbackTheme: category === 'Temples' ? 'temple' : 'village',
    uploaded: true,
  };
}

export function PhotoGalleryMasonry() {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [allPhotos, setAllPhotos] = useState<GalleryPhoto[]>(galleryPhotos);

  useEffect(() => {
    let active = true;
    listPublishedGallery()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        const cmsItems = rows.map(mapCmsPhoto);
        setAllPhotos([...cmsItems, ...galleryPhotos]);
      })
      .catch(() => {
        // Keep static fallback photos if Supabase is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const visiblePhotos: GalleryPhoto[] =
    selectedCategory === 'All'
      ? allPhotos
      : allPhotos.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visiblePhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visiblePhotos.length]);

  const activePhoto = activeIndex !== null ? visiblePhotos[activeIndex] ?? null : null;

  return (
    <div>
      {/* Category Filter Buttons */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {GALLERY_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setActiveIndex(null);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'bg-[#702B32] text-[#FFF7E8] shadow-md'
                  : 'border border-[#DFC89F] bg-[#FFFDF8] text-[#30251F] hover:border-[#B85C38]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Responsive Masonry Columns */}
      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {visiblePhotos.map((photo, index) => (
          <figure
            key={photo.id}
            className="folk-card group break-inside-avoid overflow-hidden rounded-2xl transition hover:-translate-y-1"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="relative block w-full text-left focus:outline-none focus:ring-2 focus:ring-[#D9A441]"
              aria-label={`Open ${photo.title} in full-screen lightbox`}
            >
              <VillageMediaImage
                src={photo.src}
                alt={photo.alt}
                theme={photo.fallbackTheme}
                label={photo.category}
                aspectClass={
                  photo.aspectRatio === '3/4'
                    ? 'aspect-[3/4]'
                    : photo.aspectRatio === '16/9'
                    ? 'aspect-video'
                    : photo.aspectRatio === '1/1'
                    ? 'aspect-square'
                    : 'aspect-[4/3]'
                }
              />
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#30251F]/70 text-[#FFF7E8] opacity-0 transition group-hover:opacity-100">
                <ZoomIn className="h-4 w-4" />
              </span>
            </button>
            <figcaption className="p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B85C38]">
                {photo.category}
              </span>
              <h3 className="font-display mt-0.5 text-lg font-bold text-[#702B32]">
                {photo.title}
              </h3>
              <p className="font-hindi text-xs font-medium text-[#344C70]">{photo.hindiTitle}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#30251F]/80">{photo.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Full-Screen Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1612]/92 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#702B32] text-[#FFF7E8] shadow-lg hover:bg-[#B85C38]"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveIndex((activeIndex - 1 + visiblePhotos.length) % visiblePhotos.length)
            }
            aria-label="Previous image"
            className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFF7E8]/90 text-[#702B32] shadow-lg hover:bg-[#D9A441]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="max-w-3xl w-full overflow-hidden rounded-3xl border-2 border-[#D9A441] bg-[#FFFDF8] shadow-2xl">
            <VillageMediaImage
              src={activePhoto.src}
              alt={activePhoto.alt}
              theme={activePhoto.fallbackTheme}
              label={`${activeIndex + 1} / ${visiblePhotos.length} • ${activePhoto.category}`}
              aspectClass="aspect-[16/10]"
            />
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B85C38]">
                  {activePhoto.category}
                </span>
                <span className="text-xs font-semibold text-[#30251F]/70">
                  {activeIndex + 1} of {visiblePhotos.length}
                </span>
              </div>
              <h4 className="font-display mt-1 text-2xl font-bold text-[#702B32]">
                {activePhoto.title}
              </h4>
              <p className="font-hindi text-sm font-medium text-[#B85C38]">
                {activePhoto.hindiTitle}
              </p>
              <p className="mt-2 text-sm text-[#30251F]/85">{activePhoto.caption}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveIndex((activeIndex + 1) % visiblePhotos.length)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFF7E8]/90 text-[#702B32] shadow-lg hover:bg-[#D9A441]"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
