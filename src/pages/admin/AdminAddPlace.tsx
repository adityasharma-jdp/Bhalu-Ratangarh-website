import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPinPlus,
  Upload,
  Star,
  X,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminMapPicker } from '../../components/admin/AdminMapPicker';
import {
  PLACE_CMS_CATEGORIES,
  createPlaceWithImages,
  type PlaceCmsCategory,
  type PlaceWithImages,
} from '../../services/cmsService';
import { validateImageFile } from '../../utils/imageOptimizer';

interface PendingPlacePhoto {
  file: File;
  previewUrl: string;
}

export default function AdminAddPlace() {
  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [category, setCategory] = useState<PlaceCmsCategory>('मंदिर');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState('');
  const [villageArea, setVillageArea] = useState('Bhalu Ratangarh');
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  const [files, setFiles] = useState<PendingPlacePhoto[]>([]);
  const [featuredFileIndex, setFeaturedFileIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createdPlace, setCreatedPlace] = useState<PlaceWithImages | null>(null);

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [files]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    setError(null);
    const additions: PendingPlacePhoto[] = [];
    for (const file of selected) {
      const err = validateImageFile(file);
      if (err) {
        setError(err);
        return;
      }
      additions.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    setFiles((prev) => [...prev, ...additions]);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      const next = prev.filter((_, i) => i !== index);
      if (featuredFileIndex >= next.length) {
        setFeaturedFileIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const handleMapPick = (lat: number, lng: number, addressSuggestion?: string) => {
    setLatitude(lat);
    setLongitude(lng);
    if (addressSuggestion && !address.trim()) {
      setAddress(addressSuggestion);
    }
  };

  const handleCoordinateInput = (field: 'lat' | 'lng', raw: string) => {
    if (!raw.trim()) {
      if (field === 'lat') setLatitude(null);
      else setLongitude(null);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      if (field === 'lat') setLatitude(parsed);
      else setLongitude(parsed);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedPlace(null);

    if (!name.trim() || !shortDescription.trim() || !description.trim()) {
      setError('Place name, short description, and detailed description are required.');
      return;
    }

    if (latitude === null || longitude === null) {
      setError(
        'Please select a verified location on the map (or enter valid latitude/longitude coordinates).'
      );
      return;
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      setError('Latitude must be between -90 and 90, and Longitude between -180 and 180.');
      return;
    }

    setSubmitting(true);
    setUploadProgress(files.length > 0 ? { completed: 0, total: files.length } : null);

    try {
      const saved = await createPlaceWithImages(
        {
          name,
          nameHi,
          category,
          shortDescription,
          description,
          latitude,
          longitude,
          address,
          villageArea,
          isPublished,
          isFeatured,
          files: files.map((f) => f.file),
          featuredFileIndex,
        },
        (completed, total) => setUploadProgress({ completed, total })
      );

      setCreatedPlace(saved);
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      setFiles([]);
      setFeaturedFileIndex(0);
      setName('');
      setNameHi('');
      setShortDescription('');
      setDescription('');
      setAddress('');
      setLatitude(null);
      setLongitude(null);
      setIsPublished(false);
      setIsFeatured(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create place.');
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  return (
    <AdminLayout
      title="Add New Place"
      subtitle="Drop a verified pin on the interactive village map and publish landmarks to Supabase"
      actions={
        <Link
          to="/admin/places"
          className="rounded-xl border border-[#D9A441]/50 bg-white px-3 py-2 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
        >
          View All Places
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

      {createdPlace && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Saved <strong>{createdPlace.name}</strong> ({createdPlace.is_published ? 'Published live' : 'Saved as Draft'}).
            </span>
          </div>
          <Link
            to="/admin/places"
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Manage Places
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Map & Coordinates */}
        <section className="space-y-4 rounded-2xl border border-[#D9A441]/45 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#702B32]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#702B32]">
                1. Pin Location on Interactive Map
              </h2>
              <p className="text-xs text-[#6B5449]">
                Search or click the map to capture exact latitude &amp; longitude
              </p>
            </div>
          </div>

          <AdminMapPicker
            latitude={latitude}
            longitude={longitude}
            onChange={handleMapPick}
            heightClass="h-[360px]"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="place-lat"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Latitude *
              </label>
              <input
                id="place-lat"
                type="number"
                step="0.000001"
                required
                value={latitude ?? ''}
                onChange={(e) => handleCoordinateInput('lat', e.target.value)}
                placeholder="Click map to capture"
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3 py-2 font-mono text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="place-lng"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Longitude *
              </label>
              <input
                id="place-lng"
                type="number"
                step="0.000001"
                required
                value={longitude ?? ''}
                onChange={(e) => handleCoordinateInput('lng', e.target.value)}
                placeholder="Click map to capture"
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3 py-2 font-mono text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Right: Place Metadata & Photographs */}
        <section className="space-y-4 rounded-2xl border border-[#D9A441]/45 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <MapPinPlus className="h-5 w-5 text-[#702B32]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#702B32]">
                2. Place Details &amp; Photos
              </h2>
              <p className="text-xs text-[#6B5449]">
                Bilingual names, heritage category, descriptions, and photographs
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="place-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Place Name (English) *
              </label>
              <input
                id="place-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shri Karni Mata Mandir"
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="place-name-hi"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Place Name in Hindi
              </label>
              <input
                id="place-name-hi"
                type="text"
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="श्री करणी माता मंदिर"
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="place-category"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Category *
              </label>
              <select
                id="place-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PlaceCmsCategory)}
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
              >
                {PLACE_CMS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="place-area"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Village / Area *
              </label>
              <input
                id="place-area"
                type="text"
                required
                value={villageArea}
                onChange={(e) => setVillageArea(e.target.value)}
                placeholder="Bhalu Ratangarh"
                className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="place-address"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
            >
              Full Address
            </label>
            <input
              id="place-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Bhalu Ratangarh, Tehsil Chamu, Jodhpur, Rajasthan"
              className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="place-short-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
            >
              Short Description *
            </label>
            <input
              id="place-short-desc"
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line highlight shown on directory cards"
              className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="place-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
            >
              Detailed Description *
            </label>
            <textarea
              id="place-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="History, timings, significance, and visitor notes..."
              className="mt-1 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2 text-sm focus:border-[#702B32] focus:outline-none"
            />
          </div>

          {/* Upload Place Images & Pick Featured Image */}
          <div>
            <label
              htmlFor="place-images-input"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#D9A441] bg-[#FFF7E8] px-4 py-4 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
            >
              <Upload className="h-4 w-4" />
              Upload Place Images (select Featured image below)
              <input
                id="place-images-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {files.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {files.map((item, idx) => {
                  const isHero = idx === featuredFileIndex;
                  return (
                    <div
                      key={`${item.file.name}-${idx}`}
                      className={`relative overflow-hidden rounded-xl border-2 ${
                        isHero ? 'border-[#702B32]' : 'border-[#D9A441]/40'
                      }`}
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${item.file.name}`}
                        onClick={() => removeFile(idx)}
                        className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeaturedFileIndex(idx)}
                        className={`flex w-full items-center justify-center gap-1 py-1 text-[11px] font-semibold ${
                          isHero
                            ? 'bg-[#702B32] text-[#FFF7E8]'
                            : 'bg-[#FFF7E8] text-[#6B5449] hover:bg-[#FFF0D6]'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {isHero ? 'Featured' : 'Set Featured'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-5 rounded-xl bg-[#FFF7E8] px-4 py-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#30251F]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#702B32]"
              />
              Publish Status (visible publicly)
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#30251F]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#D9A441]"
              />
              Featured Place on Home
            </label>
          </div>

          {uploadProgress && (
            <p className="text-xs font-medium text-[#702B32]">
              Uploading images: {uploadProgress.completed} / {uploadProgress.total}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5B2127] disabled:opacity-60"
          >
            {submitting
              ? 'Saving Place & Uploading Images...'
              : isPublished
              ? 'Save & Publish Place'
              : 'Save Place as Draft'}
          </button>
        </section>
      </form>
    </AdminLayout>
  );
}
