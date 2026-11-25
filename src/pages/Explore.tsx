import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Map as MapIcon, X } from 'lucide-react';
import { PageHeaderBanner } from '../components/layout/PageShell';
import { DirectoryCard } from '../components/cards/DirectoryCard';
import { type LocationCategory } from '../data/locations';
import { useVillageLocations } from '../services/locationService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type FilterType = 'All' | LocationCategory;
const FILTERS: FilterType[] = ['All', 'Shops', 'Temples', 'Government', 'Important Places'];

export default function Explore() {
  useDocumentTitle(
    'Explore Our Village',
    'Search and browse local shops, temples, Gram Panchayat, and landmarks in Bhalu Ratangarh.'
  );

  const locations = useVillageLocations();
  const [category, setCategory] = useState<FilterType>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return locations.filter((loc) => {
      const catMatch = category === 'All' || loc.category === category;
      const textMatch =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        (loc.hindiName?.toLowerCase().includes(q) ?? false) ||
        loc.description.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [locations, category, query]);

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Bhalu Ratangarh Directory"
        title="EXPLORE OUR VILLAGE"
        hindiSubtitle="हर गली, हर जगह, हमारी पहचान"
        description="Search and filter verified landmarks, local shops, sacred temples, and public institutions across Bhalu Ratangarh."
        breadcrumbs={[{ label: 'Explore Our Village' }]}
        actions={
          <Link
            to="/map"
            className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
          >
            <MapIcon className="h-3.5 w-3.5 text-[#D9A441]" />
            Open Interactive Map
          </Link>
        }
      />

      <section className="bg-mandana-pattern px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Search & Category Controls */}
          <div className="folk-card mb-8 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B85C38]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search places in Bhalu Ratangarh..."
                aria-label="Search village directory"
                className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] py-2.5 pl-10 pr-9 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#702B32]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCategory(f)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === f
                      ? 'bg-[#702B32] text-[#FFF7E8]'
                      : 'border border-[#DFC89F] bg-[#FFF7E8] text-[#30251F] hover:border-[#B85C38]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Results Grid */}
          {filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <DirectoryCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="folk-card rounded-2xl p-10 text-center">
              <p className="font-display text-xl font-bold text-[#702B32]">
                No matching places found
              </p>
              <p className="mt-2 text-sm text-[#30251F]/80">
                Try clearing your filter or suggest a new village place to add to the directory.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setQuery('');
                  }}
                  className="rounded-xl border border-[#702B32] px-4 py-2 text-xs font-semibold text-[#702B32]"
                >
                  Reset Filters
                </button>
                <Link
                  to="/community"
                  className="rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8]"
                >
                  Suggest a Place
                </Link>
              </div>
            </div>
          )}

          {/* Cross-links to dedicated sub-directories */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link to="/shops" className="folk-card rounded-2xl p-5 hover:border-[#702B32]">
              <h3 className="font-display text-lg font-bold text-[#702B32]">Local Shops</h3>
              <p className="mt-1 text-xs text-[#30251F]/80">Kirana stores & roadside services</p>
            </Link>
            <Link to="/temples" className="folk-card rounded-2xl p-5 hover:border-[#702B32]">
              <h3 className="font-display text-lg font-bold text-[#702B32]">Temples</h3>
              <p className="mt-1 text-xs text-[#30251F]/80">Sacred shrines & samadhi sthal</p>
            </Link>
            <Link to="/areas" className="folk-card rounded-2xl p-5 hover:border-[#702B32]">
              <h3 className="font-display text-lg font-bold text-[#702B32]">Areas & Nagar</h3>
              <p className="mt-1 text-xs text-[#30251F]/80">Preliminary regional research list</p>
            </Link>
            <Link to="/institutions" className="folk-card rounded-2xl p-5 hover:border-[#702B32]">
              <h3 className="font-display text-lg font-bold text-[#702B32]">Institutions</h3>
              <p className="mt-1 text-xs text-[#30251F]/80">Gram Panchayat Bhalu Ratangarh</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
