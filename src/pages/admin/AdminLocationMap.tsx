import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MapPinPlus, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminMapPicker, type ExistingMapPin } from '../../components/admin/AdminMapPicker';
import {
  listAdminPlaces,
  updatePlace,
  type PlaceWithImages,
} from '../../services/cmsService';
import { locations as staticDirectoryLocations } from '../../data/locations';

export default function AdminLocationMap() {
  const [places, setPlaces] = useState<PlaceWithImages[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceWithImages | null>(null);
  const [draftLat, setDraftLat] = useState<number | null>(null);
  const [draftLng, setDraftLng] = useState<number | null>(null);
  const [draftAddress, setDraftAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPlaces = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAdminPlaces();
      setPlaces(data);
      if (data.length > 0 && !selectedPlace) {
        selectPlace(data[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load map locations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPlaces();
  }, []);

  const selectPlace = (place: PlaceWithImages) => {
    setSelectedPlace(place);
    setDraftLat(place.latitude);
    setDraftLng(place.longitude);
    setDraftAddress(place.address);
    setNotice(null);
  };

  const handleSaveCoordinates = async () => {
    if (!selectedPlace) return;
    if (draftLat === null || draftLng === null) {
      setError('Click on the map to pick coordinates before saving.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updatePlace(selectedPlace.id, {
        latitude: draftLat,
        longitude: draftLng,
        address: draftAddress.trim(),
      });
      setPlaces((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setSelectedPlace(updated);
      setNotice(`Saved updated map coordinates for "${updated.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update coordinates.');
    } finally {
      setSaving(false);
    }
  };

  const existingPins: ExistingMapPin[] = [
    ...staticDirectoryLocations
      .filter((l) => l.latitude !== null && l.longitude !== null)
      .map((l) => ({
        id: `dir-${l.id}`,
        name: `${l.name} (Directory)`,
        category: l.category,
        lat: l.latitude as number,
        lng: l.longitude as number,
        isPublished: true,
      })),
    ...places
      .filter((p) => p.latitude !== null && p.longitude !== null)
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        lat: p.latitude as number,
        lng: p.longitude as number,
        isPublished: p.is_published,
      })),
  ];

  return (
    <AdminLayout
      title="Manage Location Map"
      subtitle="Inspect all directory & CMS village pins, select a CMS place, and reposition coordinates"
      actions={
        <Link
          to="/admin/places/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-3.5 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
        >
          <MapPinPlus className="h-3.5 w-3.5 text-[#D9A441]" />
          Drop New Place
        </Link>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#D9A441]/45 bg-white p-5 shadow-xs lg:col-span-8">
          <AdminMapPicker
            latitude={draftLat}
            longitude={draftLng}
            onChange={(lat, lng) => {
              setDraftLat(lat);
              setDraftLng(lng);
            }}
            existingPins={existingPins}
            selectedExistingId={selectedPlace?.id ?? null}
            onSelectExistingPin={(id) => {
              const found = places.find((p) => p.id === id);
              if (found) selectPlace(found);
            }}
            heightClass="h-[460px]"
          />
        </section>

        <aside className="space-y-4 rounded-2xl border border-[#D9A441]/45 bg-white p-5 shadow-xs lg:col-span-4">
          <h2 className="font-display text-lg font-bold text-[#702B32]">CMS Places on Map</h2>

          {loading ? (
            <p className="text-xs text-[#6B5449]">Loading places...</p>
          ) : places.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D9A441]/60 bg-[#FFF7E8] p-5 text-center">
              <p className="text-sm font-semibold text-[#702B32]">No CMS places added yet</p>
              <p className="mt-1 text-xs text-[#6B5449]">
                Blue pins show the {staticDirectoryLocations.filter((l) => l.latitude !== null).length}{' '}
                baseline directory locations. Add a new CMS place to edit coordinates here.
              </p>
            </div>
          ) : (
            <ul className="max-h-56 divide-y divide-[#D9A441]/25 overflow-y-auto rounded-xl border border-[#D9A441]/30">
              {places.map((place) => {
                const active = selectedPlace?.id === place.id;
                return (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => selectPlace(place)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition ${
                        active ? 'bg-[#702B32] text-[#FFF7E8]' : 'hover:bg-[#FFF7E8]'
                      }`}
                    >
                      <span className="truncate font-semibold">{place.name}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          active
                            ? 'bg-[#D9A441] text-[#30251F]'
                            : place.is_published
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {place.is_published ? 'Live' : 'Draft'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {selectedPlace && (
            <div className="space-y-3 border-t border-[#D9A441]/30 pt-4">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#702B32]">
                <MapPin className="h-4 w-4 text-[#C27834]" />
                <span>Editing: {selectedPlace.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#6B5449]">Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={draftLat ?? ''}
                    onChange={(e) => setDraftLat(e.target.value ? Number(e.target.value) : null)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-2.5 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#6B5449]">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={draftLng ?? ''}
                    onChange={(e) => setDraftLng(e.target.value ? Number(e.target.value) : null)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-2.5 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#6B5449]">Address</label>
                <input
                  type="text"
                  value={draftAddress}
                  onChange={(e) => setDraftAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-xs"
                />
              </div>

              <button
                type="button"
                onClick={() => void handleSaveCoordinates()}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#702B32] px-4 py-2.5 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5 text-[#D9A441]" />
                {saving ? 'Saving coordinates...' : 'Save New Coordinates'}
              </button>
            </div>
          )}
        </aside>
      </div>
    </AdminLayout>
  );
}
