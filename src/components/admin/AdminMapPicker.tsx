import { useEffect, useState, type FormEvent } from 'react';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { Search, Crosshair, MapPin, AlertCircle } from 'lucide-react';
import { VILLAGE_REGION_META } from '../../data/locations';

export interface ExistingMapPin {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  isPublished?: boolean;
}

interface AdminMapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number, addressSuggestion?: string) => void;
  existingPins?: ExistingMapPin[];
  selectedExistingId?: string | null;
  onSelectExistingPin?: (id: string) => void;
  heightClass?: string;
}

interface NominatimHit {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

function createPinIcon(color: string, active: boolean) {
  const size = active ? 38 : 30;
  return L.divIcon({
    className: 'admin-map-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:${active ? '3px' : '2px'} solid #FFF7E8;box-shadow:0 4px 12px rgba(48,37,31,0.4);">
      <span style="transform:rotate(45deg);width:8px;height:8px;border-radius:999px;background:#FFF7E8;"></span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

function ViewportSync({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.7 });
  }, [center, zoom, map]);
  return null;
}

function ClickCaptureLayer({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

export function AdminMapPicker({
  latitude,
  longitude,
  onChange,
  existingPins = [],
  selectedExistingId = null,
  onSelectExistingPin,
  heightClass = 'h-[380px]',
}: AdminMapPickerProps) {
  const defaultCenter: [number, number] = [
    latitude ?? VILLAGE_REGION_META.regionalCenterLat,
    longitude ?? VILLAGE_REGION_META.regionalCenterLng,
  ];
  const [center, setCenter] = useState<[number, number]>(defaultCenter);
  const [zoom, setZoom] = useState<number>(
    latitude !== null && longitude !== null ? 15 : VILLAGE_REGION_META.regionalZoom
  );

  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<NominatimHit[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      setCenter([latitude, longitude]);
      setZoom((prev) => (prev < 14 ? 15 : prev));
    }
  }, [latitude, longitude]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query) return;

    setSearching(true);
    setSearchError(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
        query
      )}`;
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        throw new Error('OpenStreetMap location search failed.');
      }
      const data = (await res.json()) as NominatimHit[];
      setSearchResults(data);
      if (data.length === 0) {
        setSearchError('No matching locations found. Try clicking directly on the map.');
      }
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Unable to reach OpenStreetMap search service.'
      );
    } finally {
      setSearching(false);
    }
  };

  const selectSearchHit = (hit: NominatimHit) => {
    const lat = Number(Number(hit.lat).toFixed(6));
    const lng = Number(Number(hit.lon).toFixed(6));
    setCenter([lat, lng]);
    setZoom(16);
    setSearchResults([]);
    onChange(lat, lng, hit.display_name);
  };

  const resetToRegion = () => {
    setCenter([
      VILLAGE_REGION_META.regionalCenterLat,
      VILLAGE_REGION_META.regionalCenterLng,
    ]);
    setZoom(VILLAGE_REGION_META.regionalZoom);
  };

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C27834]" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSearch(e);
              }
            }}
            placeholder="Search village landmark or area (e.g. Bhalu Ratangarh, Chamu)"
            aria-label="Search OpenStreetMap for village place"
            className="w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] py-2 pl-9 pr-3 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={(e) => void handleSearch(e)}
          disabled={searching || !searchText.trim()}
          className="rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127] disabled:opacity-50"
        >
          {searching ? 'Searching...' : 'Find on Map'}
        </button>
        <button
          type="button"
          onClick={resetToRegion}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9A441]/50 bg-white px-3 py-2 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
        >
          <Crosshair className="h-3.5 w-3.5" />
          Bhalu Region
        </button>
      </div>

      {searchError && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {searchResults.length > 0 && (
        <ul className="divide-y divide-[#D9A441]/25 rounded-xl border border-[#D9A441]/50 bg-white shadow-xs">
          {searchResults.map((hit) => (
            <li key={hit.place_id}>
              <button
                type="button"
                onClick={() => selectSearchHit(hit)}
                className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-xs hover:bg-[#FFF7E8]"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#702B32]" />
                <span className="text-[#30251F]">{hit.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Map Canvas */}
      <div
        className={`relative overflow-hidden rounded-2xl border border-[#D9A441]/60 shadow-inner ${heightClass}`}
      >
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ViewportSync center={center} zoom={zoom} />
          <ClickCaptureLayer onPick={(lat, lng) => onChange(lat, lng)} />

          {existingPins.map((pin) => {
            const isSelected = pin.id === selectedExistingId;
            return (
              <Marker
                key={pin.id}
                position={[pin.lat, pin.lng]}
                icon={createPinIcon(
                  pin.isPublished === false ? '#B45309' : '#344C70',
                  isSelected
                )}
                eventHandlers={{
                  click: () => onSelectExistingPin?.(pin.id),
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <p className="font-bold text-[#702B32]">{pin.name}</p>
                    <p className="text-[#6B5449]">{pin.category}</p>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {latitude !== null && longitude !== null && (
            <Marker
              position={[latitude, longitude]}
              draggable
              icon={createPinIcon('#702B32', true)}
              eventHandlers={{
                dragend(event) {
                  const marker = event.target as L.Marker;
                  const pos = marker.getLatLng();
                  onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
                },
              }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-[#702B32]">Selected Location Pin</p>
                  <p className="font-mono">
                    {latitude.toFixed(6)}, {longitude.toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      <p className="text-xs text-[#6B5449]">
        Click anywhere on the map to drop the marker, or drag the maroon pin to fine-tune GPS
        coordinates.
      </p>
    </div>
  );
}
