import { Link } from 'react-router-dom';
import { Store, PlusCircle } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { DirectoryCard } from '../components/cards/DirectoryCard';
import { shopsData } from '../data/shops';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useVillageLocations } from '../services/locationService';

export default function Shops() {
  const liveLocations = useVillageLocations();
  const staticSlugs = new Set(shopsData.map((s) => s.slug));
  const cmsShops = liveLocations.filter(
    (loc) => loc.category === 'Shops' && !staticSlugs.has(loc.slug)
  );
  const allShops = [...cmsShops, ...shopsData];

  useDocumentTitle(
    'Local Shops',
    'Directory of local shops, kirana stores, and repair services in Bhalu Ratangarh, Jodhpur.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Village Commerce & Services"
        title="LOCAL SHOPS"
        hindiSubtitle="भालू रतनगढ़ की स्थानीय दुकानें एवं सेवाएं"
        description="Neighborhood kirana stores and essential local services serving families and travelers in Bhalu Ratangarh."
        breadcrumbs={[{ label: 'Local Shops' }]}
        actions={
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
          >
            <PlusCircle className="h-3.5 w-3.5 text-[#D9A441]" />
            Add / Verify a Shop
          </Link>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#D9A441]/70 bg-[#FFFDF8] p-4 text-sm text-[#30251F]/85">
            <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#B85C38]" />
            <p>
              <strong>Owner Verification Notice:</strong> Listings marked{' '}
              <em>Provisional</em> or <em>Pending Verification</em> (such as Bhawani Tube Repair &
              Puncture Service) are awaiting direct confirmation of exact shop name, phone number,
              timings, and GPS coordinates from owners.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allShops.map((shop) => (
              <DirectoryCard key={shop.id} item={shop} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
