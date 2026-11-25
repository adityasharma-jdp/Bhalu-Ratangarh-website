import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { PhotoGalleryMasonry } from '../components/gallery/PhotoGalleryMasonry';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Gallery() {
  useDocumentTitle(
    'Village Photo Gallery — Memories of Our Village',
    'Browse authentic photographs and cultural scenes from Bhalu Ratangarh in an interactive masonry lightbox gallery.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Village Visual Archive"
        title="MEMORIES OF OUR VILLAGE"
        hindiSubtitle="भालू रतनगढ़ की तस्वीरें और यादें"
        description="Explore Bhalu Ratangarh through landscapes, sacred temples, local shops, and festive traditions. Click any photo to open the full-screen lightbox."
        breadcrumbs={[{ label: 'Village Photo Gallery' }]}
        actions={
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
          >
            <Camera className="h-3.5 w-3.5 text-[#D9A441]" />
            Submit Village Photo
          </Link>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 rounded-2xl border border-[#D9A441]/60 bg-[#FFFDF8] p-4 text-xs leading-relaxed text-[#30251F]/85">
            <strong className="text-[#702B32]">Asset Directory Ready:</strong> Gallery entries load
            from <code>public/assets/gallery/</code> via <code>src/data/gallery.ts</code>. Where
            photos have not yet been uploaded, handcrafted Rajasthani folk-art illustrations appear
            without broken image frames or unrelated stock photos.
          </div>
          <PhotoGalleryMasonry />
        </div>
      </section>
    </div>
  );
}
