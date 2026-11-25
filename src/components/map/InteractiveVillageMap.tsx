import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  LocateFixed,
  Navigation,
  MapPin,
  Phone,
  ArrowRight,
  Globe,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  locations as staticLocations,
  LocationCategory,
  LocationEntry,
  VILLAGE_REGION_META,
} from '../../data/locations';
import { useVillageLocations } from '../../services/locationService';
import { villageAreasData } from '../../data/areas';
import { VillageMediaImage } from '../cards/VillageMediaCard';

type FilterCategory = 'All' | LocationCategory;

const CATEGORIES: FilterCategory[] = [
  'All',
  'Important Places',
  'Shops',
  'Temples',
  'Government',
  'Village Areas',
];

const CATEGORY_COLORS: Record<LocationCategory, string> = {
  'Important Places': '#702B32',
  Shops: '#B85C38',
  Temples: '#D9A441',
  Government: '#344C70',
  'Village Areas': '#77805B',
};

function createFolkMarkerIcon(color: string, label: string) {
  return L.divIcon({
    className: 'custom-folk-marker',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2.5px solid #FFF7E8;box-shadow:0 4px 10px rgba(48,37,31,0.35);">
      <span style="transform:rotate(45deg);color:#FFF7E8;font-size:12px;font-weight:700;font-family:Inter,sans-serif;">${label}</span>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
  });
}

function MapViewportController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.9 });
  }, [center, zoom, map]);
  return null;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export function InteractiveVillageMap() {
  const locations = useVillageLocations();
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<LocationEntry | null>(staticLocations[0]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    VILLAGE_REGION_META.regionalCenterLat,
    VILLAGE_REGION_META.regionalCenterLng,
  ]);
  const [mapZoom, setMapZoom] = useState(VILLAGE_REGION_META.regionalZoom);

  // Visitor geolocation & optional OSRM route line
  const [visitorPos, setVisitorPos] = useState<[number, number] | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [routeCoords, setRouteCoords] = useState<[number, number][] | null>(null);

  // Explicit user-triggered Nominatim lookup (respects OSM usage policy)
  const [osmQuery, setOsmQuery] = useState('Bhalu Ratangarh, Chamu, Jodhpur');
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmResults, setOsmResults] = useState<NominatimResult[]>([]);
  const [osmError, setOsmError] = useState<string | null>(null);
  const [selectedOsm, setSelectedOsm] = useState<NominatimResult | null>(null);

  // Combine locations + Village Areas (with pending coordinates clearly marked)
  const allDirectoryEntries = useMemo<LocationEntry[]>(() => {
    const areaAsLocations: LocationEntry[] = villageAreasData.map((area) => ({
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
    }));

    return [...locations, ...areaAsLocations];
  }, [locations]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDirectoryEntries.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.hindiName?.toLowerCase().includes(q) ?? false) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [allDirectoryEntries, selectedCategory, searchQuery]);

  const mappableEntries = useMemo(
    () =>
      filteredEntries.filter(
        (item): item is LocationEntry & { latitude: number; longitude: number } =>
          item.coordinateVerified && item.latitude !== null && item.longitude !== null
      ),
    [filteredEntries]
  );

  const handleSelectEntry = (entry: LocationEntry) => {
    setSelectedEntry(entry);
    setRouteCoords(null);
    if (entry.coordinateVerified && entry.latitude !== null && entry.longitude !== null) {
      setMapCenter([entry.latitude, entry.longitude]);
      setMapZoom(14);
    }
  };

  const handleLocateVisitor = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGeoStatus('Requesting your current location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setVisitorPos(coords);
        setMapCenter(coords);
        setMapZoom(12);
        setGeoStatus(`Current location detected (${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}).`);
      },
      (err) => {
        setGeoStatus(`Location permission unavailable: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleOsrmRoute = async (destLat: number, destLng: number) => {
    if (!visitorPos) {
      setGeoStatus('Enable "My Location" first to calculate a live OSRM road route.');
      return;
    }
    try {
      setGeoStatus('Calculating road route via OSRM...');
      const url = `https://router.project-osrm.org/route/v1/driving/${visitorPos[1]},${visitorPos[0]};${destLng},${destLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('OSRM route unavailable');
      const data = await res.json();
      const coords = data?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
      if (coords && coords.length > 0) {
        setRouteCoords(coords.map(([lng, lat]) => [lat, lng]));
        const km = (data.routes[0].distance / 1000).toFixed(1);
        const mins = Math.round(data.routes[0].duration / 60);
        setGeoStatus(`Route calculated via OSRM: ~${km} km (${mins} mins drive).`);
      } else {
        setGeoStatus('No road route returned; use Google Maps directions button.');
      }
    } catch {
      setGeoStatus('Live OSRM routing unavailable right now. Please use Get Directions (Google Maps).');
    }
  };

  const handleNominatimSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!osmQuery.trim()) return;
    setOsmLoading(true);
    setOsmError(null);
    setOsmResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
        osmQuery.trim()
      )}`;
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
      });
      if (!res.ok) throw new Error(`Nominatim returned status ${res.status}`);
      const data = (await res.json()) as NominatimResult[];
      setOsmResults(data);
      if (data.length > 0) {
        const first = data[0];
        setSelectedOsm(first);
        setMapCenter([parseFloat(first.lat), parseFloat(first.lon)]);
        setMapZoom(13);
      } else {
        setOsmError('No OpenStreetMap results matched that query. Try "Chamu, Jodhpur, Rajasthan".');
      }
    } catch {
      setOsmError('OpenStreetMap Nominatim lookup could not be reached right now.');
    } finally {
      setOsmLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Search & Category Filter Controls */}
      <div className="folk-card rounded-2xl p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label htmlFor="map-search" className="sr-only">
              Search village places
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B85C38]" />
              <input
                id="map-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shops, temples, areas, panchayat..."
                className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] py-2.5 pl-10 pr-9 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#702B32]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2 lg:col-span-7 lg:justify-end">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#702B32] text-[#FFF7E8] shadow-sm'
                      : 'border border-[#DFC89F] bg-[#FFF7E8] text-[#30251F] hover:border-[#B85C38]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live OpenStreetMap Nominatim + Geolocation Tools */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#EAD8B5] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleNominatimSearch} className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#344C70]" />
              <input
                type="text"
                value={osmQuery}
                onChange={(e) => setOsmQuery(e.target.value)}
                aria-label="OpenStreetMap Nominatim search"
                placeholder="Query OpenStreetMap Nominatim..."
                className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] py-2 pl-9 pr-3 text-xs text-[#30251F] focus:border-[#344C70] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={osmLoading}
              className="rounded-xl bg-[#344C70] px-4 py-2 text-xs font-semibold text-[#FFF7E8] transition hover:bg-[#283B58] disabled:opacity-60"
            >
              {osmLoading ? 'Searching OSM...' : 'Lookup on OpenStreetMap'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLocateVisitor}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#702B32] bg-[#FFF7E8] px-3.5 py-2 text-xs font-semibold text-[#702B32] transition hover:bg-[#EAD8B5]"
            >
              <LocateFixed className="h-3.5 w-3.5 text-[#B85C38]" />
              My Location
            </button>
            <button
              type="button"
              onClick={() => {
                setMapCenter([
                  VILLAGE_REGION_META.regionalCenterLat,
                  VILLAGE_REGION_META.regionalCenterLng,
                ]);
                setMapZoom(VILLAGE_REGION_META.regionalZoom);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2 text-xs font-semibold text-[#30251F] hover:bg-[#EAD8B5]/60"
            >
              <MapPin className="h-3.5 w-3.5 text-[#702B32]" />
              Reset View
            </button>
          </div>
        </div>

        {(geoStatus || osmError || osmResults.length > 0) && (
          <div className="mt-3 space-y-1.5 text-xs">
            {geoStatus && <p className="font-medium text-[#344C70]">{geoStatus}</p>}
            {osmError && <p className="font-medium text-[#B85C38]">{osmError}</p>}
            {osmResults.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#702B32]">OSM Results:</span>
                {osmResults.map((res) => (
                  <button
                    key={res.place_id}
                    type="button"
                    onClick={() => {
                      setSelectedOsm(res);
                      setMapCenter([parseFloat(res.lat), parseFloat(res.lon)]);
                      setMapZoom(13);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-left text-[11px] transition ${
                      selectedOsm?.place_id === res.place_id
                        ? 'border-[#344C70] bg-[#344C70] text-[#FFF7E8]'
                        : 'border-[#DFC89F] bg-[#FFF7E8] text-[#30251F]'
                    }`}
                  >
                    {res.display_name.split(',').slice(0, 3).join(', ')}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Split: Mobile displays Map FIRST, Desktop displays Folk-Art Sidebar + Map */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Map Column (Order 1 on mobile, Order 2 on desktop) */}
        <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border-2 border-[#702B32] bg-[#EAD8B5] shadow-xl">
            <div className="h-[420px] w-full sm:h-[520px]">
              <MapContainer
                center={[
                  VILLAGE_REGION_META.regionalCenterLat,
                  VILLAGE_REGION_META.regionalCenterLng,
                ]}
                zoom={VILLAGE_REGION_META.regionalZoom}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapViewportController center={mapCenter} zoom={mapZoom} />

                {mappableEntries.map((entry) => (
                  <Marker
                    key={entry.id}
                    position={[entry.latitude, entry.longitude]}
                    icon={createFolkMarkerIcon(
                      CATEGORY_COLORS[entry.category],
                      entry.category.charAt(0)
                    )}
                    eventHandlers={{
                      click: () => handleSelectEntry(entry),
                    }}
                  >
                    <Popup maxWidth={280}>
                      <div className="space-y-2 p-1">
                        <span className="inline-block rounded-full bg-[#702B32] px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFF7E8]">
                          {entry.category}
                        </span>
                        <h4 className="font-display text-base font-bold text-[#702B32]">
                          {entry.name}
                        </h4>
                        <p className="text-xs leading-snug text-[#30251F]">{entry.description}</p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Link
                            to={`/directory/${entry.slug}`}
                            className="rounded-lg bg-[#702B32] px-2.5 py-1 text-[11px] font-semibold text-[#FFF7E8]"
                          >
                            View Details
                          </Link>
                          <a
                            href={entry.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[#702B32] px-2.5 py-1 text-[11px] font-semibold text-[#702B32]"
                          >
                            Get Directions
                          </a>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {selectedOsm && (
                  <Marker
                    position={[parseFloat(selectedOsm.lat), parseFloat(selectedOsm.lon)]}
                    icon={createFolkMarkerIcon('#344C70', 'O')}
                  >
                    <Popup>
                      <div className="p-1 text-xs">
                        <p className="font-bold text-[#344C70]">OpenStreetMap Result</p>
                        <p className="mt-1">{selectedOsm.display_name}</p>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${selectedOsm.lat},${selectedOsm.lon}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block font-semibold text-[#702B32] underline"
                        >
                          Directions in Google Maps
                        </a>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {visitorPos && (
                  <Marker
                    position={visitorPos}
                    icon={createFolkMarkerIcon('#77805B', 'You')}
                  >
                    <Popup>
                      <span className="text-xs font-semibold">Your Current Location</span>
                    </Popup>
                  </Marker>
                )}

                {routeCoords && (
                  <Polyline
                    positions={routeCoords}
                    pathOptions={{ color: '#702B32', weight: 4, dashArray: '8 6' }}
                  />
                )}
              </MapContainer>
            </div>
          </div>

          {/* Active Location Information Card */}
          {selectedEntry && (
            <div className="folk-card rounded-2xl p-5">
              <div className="grid gap-5 sm:grid-cols-12">
                <div className="overflow-hidden rounded-xl sm:col-span-4">
                  <VillageMediaImage
                    src={selectedEntry.image}
                    alt={selectedEntry.name}
                    theme={selectedEntry.fallbackTheme}
                    label={selectedEntry.category}
                  />
                </div>
                <div className="flex flex-col justify-between sm:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#702B32] px-2.5 py-0.5 text-[11px] font-bold text-[#FFF7E8]">
                        {selectedEntry.category}
                      </span>
                      {selectedEntry.coordinateVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#77805B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5538]">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified Coordinates ({selectedEntry.latitude}, {selectedEntry.longitude})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B85C38]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9B4323]">
                          <AlertCircle className="h-3 w-3" />
                          Exact GPS Coordinates Pending Verification
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-2 text-xl font-bold text-[#702B32]">
                      {selectedEntry.name}
                    </h3>
                    {selectedEntry.hindiName && (
                      <p className="font-hindi text-sm font-medium text-[#B85C38]">
                        {selectedEntry.hindiName}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-[#30251F]/85">{selectedEntry.description}</p>

                    <div className="mt-3 space-y-1 text-xs text-[#30251F]/80">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#B85C38]" />
                        {selectedEntry.address}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#B85C38]" />
                        {selectedEntry.phone ?? 'Contact number pending verification'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/directory/${selectedEntry.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
                    >
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <a
                      href={selectedEntry.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#702B32] bg-[#FFF7E8] px-4 py-2 text-xs font-semibold text-[#702B32] hover:bg-[#EAD8B5]"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[#B85C38]" />
                      {selectedEntry.coordinateVerified ? 'Get Directions (Google Maps)' : 'Search in Google Maps'}
                    </a>

                    {selectedEntry.coordinateVerified &&
                      selectedEntry.latitude !== null &&
                      selectedEntry.longitude !== null && (
                        <button
                          type="button"
                          onClick={() =>
                            handleOsrmRoute(selectedEntry.latitude!, selectedEntry.longitude!)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#344C70] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#283B58]"
                        >
                          Road Route (OSRM)
                        </button>
                      )}

                    {!selectedEntry.coordinateVerified && (
                      <Link
                        to="/community"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9A441] bg-[#D9A441]/20 px-3.5 py-2 text-xs font-semibold text-[#30251F] hover:bg-[#D9A441]/40"
                      >
                        Submit Exact GPS Coordinates
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stylish Folk-Art Directory Sidebar (Order 2 on mobile, Order 1 on desktop) */}
        <aside className="order-2 lg:order-1 lg:col-span-4">
          <div className="folk-card folk-border-top flex h-full max-h-[680px] flex-col rounded-3xl p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#EAD8B5] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#702B32]">
                  Village Places ({filteredEntries.length})
                </h2>
                <p className="text-[11px] text-[#30251F]/75">
                  Select a place to inspect status & directions
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {filteredEntries.map((item) => {
                const isSelected = selectedEntry?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectEntry(item)}
                    className={`w-full rounded-2xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#702B32] bg-[#702B32] text-[#FFF7E8] shadow-md'
                        : 'border-[#EAD8B5] bg-[#FFF7E8] text-[#30251F] hover:border-[#B85C38]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isSelected
                            ? 'bg-[#D9A441] text-[#30251F]'
                            : 'bg-[#EAD8B5] text-[#702B32]'
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className="text-[10px] font-semibold opacity-85">
                        {item.coordinateVerified ? 'GPS Verified' : 'GPS Pending'}
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-sm font-bold">{item.name}</h3>
                    {item.hindiName && (
                      <p className="font-hindi text-xs opacity-85">{item.hindiName}</p>
                    )}
                  </button>
                );
              })}

              {filteredEntries.length === 0 && (
                <p className="py-8 text-center text-sm text-[#30251F]/70">
                  No places matched your search or category filter.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
