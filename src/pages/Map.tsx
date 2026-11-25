import { PageHeaderBanner } from '../components/layout/PageShell';
import { InteractiveVillageMap } from '../components/map/InteractiveVillageMap';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function MapPage() {
  useDocumentTitle(
    'Interactive Village Map',
    'Explore Bhalu Ratangarh, Chamu, Jodhpur on an interactive OpenStreetMap powered map with filters, Nominatim search, and directions.'
  );

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Interactive GIS & Geographical Map"
        title="EXPLORE OUR VILLAGE"
        hindiSubtitle="Har Gali, Har Jagah, Hamari Pehchaan"
        description="Real interactive geographical map of Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan powered by Leaflet and OpenStreetMap. Filter categories, search locations, look up places via Nominatim, or get directions."
        breadcrumbs={[{ label: 'Interactive Village Map' }]}
      />

      <section className="bg-mandana-pattern px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 rounded-2xl border border-[#D9A441] bg-[#FFFDF8] p-4 text-xs leading-relaxed text-[#30251F]/85">
            <strong className="text-[#702B32]">Coordinate Integrity Policy:</strong> Only verified
            geographical coordinates are placed as precise GPS markers (currently anchored on Chamu
            Tehsil regional coordinates 26.6507° N, 72.5614° E). Individual village shops, temples,
            and areas remain searchable in the map directory with status{' '}
            <em>Pending Verification</em> until exact GPS coordinates are confirmed.
          </div>
          <InteractiveVillageMap />
        </div>
      </section>
    </div>
  );
}
