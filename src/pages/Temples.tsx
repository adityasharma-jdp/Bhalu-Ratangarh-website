import { Link } from 'react-router-dom';
import { Landmark, PlusCircle } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { DirectoryCard } from '../components/cards/DirectoryCard';
import { templesData } from '../data/temples';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useVillageLocations } from '../services/locationService';

export default function Temples() {
  const liveLocations = useVillageLocations();
  const staticSlugs = new Set(templesData.map((t) => t.slug));
  const cmsTemples = liveLocations.filter(
    (loc) => loc.category === 'Temples' && !staticSlugs.has(loc.slug)
  );
  const allTemples = [...cmsTemples, ...templesData];

  useDocumentTitle(
    'Temples & Religious Places',
    'Discover Radha Krishna Temple, Baba Ramdev Temple, and Guru Maharaj Samadhi Sthal in Bhalu Ratangarh.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Sacred Heritage & Faith"
        title="TEMPLES & RELIGIOUS PLACES"
        hindiSubtitle="भालू रतनगढ़ के पावन मंदिर एवं आस्था स्थल"
        description="Sacred shrines and spiritual landmarks at the heart of faith, festivals, and devotional gatherings in Bhalu Ratangarh."
        breadcrumbs={[{ label: 'Temples & Religious Places' }]}
        actions={
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
          >
            <PlusCircle className="h-3.5 w-3.5 text-[#D9A441]" />
            Share Temple Photos / Timings
          </Link>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#D9A441]/70 bg-[#FFFDF8] p-4 text-sm text-[#30251F]/85">
            <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-[#702B32]" />
            <p>
              Every temple listing respects local tradition and shares only confirmed details.
              Community members can submit authentic photographs, verified aarti timings, or GPS
              coordinates anytime.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allTemples.map((temple) => (
              <DirectoryCard key={temple.id} item={temple} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
