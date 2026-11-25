import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPinned,
  MapPinPlus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Star,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminMapPicker } from '../../components/admin/AdminMapPicker';
import {
  PLACE_CMS_CATEGORIES,
  deletePlace,
  listAdminPlaces,
  updatePlace,
  type PlaceCmsCategory,
  type PlaceWithImages,
} from '../../services/cmsService';
import { resolveGalleryImageUrl } from '../../lib/supabase';

export default function AdminPlaces() {
  const [places, setPlaces] = useState<PlaceWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  // Edit modal
  const [editing, setEditing] = useState<PlaceWithImages | null>(null);
  const [editName, setEditName] = useState('');
  const [editNameHi, setEditNameHi] = useState('');
  const [editCategory, setEditCategory] = useState<PlaceCmsCategory>('मंदिर');
  const [editShort, setEditShort] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editArea, setEditArea] = useState('');
  const [editLat, setEditLat] = useState<number | null>(null);
  const [editLng, setEditLng] = useState<number | null>(null);
  const [editFeaturedImg, setEditFeaturedImg] = useState<string | null>(null);
  const [editPublished, setEditPublished] = useState(false);
  const [editFeatured, setEditFeatured] = useState(false);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [confirmDelete, setConfirmDelete] = useState<PlaceWithImages | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPlaces = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAdminPlaces();
      setPlaces(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load village places.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPlaces();
  }, []);

  const openEdit = (place: PlaceWithImages) => {
    setEditing(place);
    setEditName(place.name);
    setEditNameHi(place.name_hi ?? '');
    setEditCategory(
      PLACE_CMS_CATEGORIES.includes(place.category as PlaceCmsCategory)
        ? (place.category as PlaceCmsCategory)
        : 'अन्य'
    );
    setEditShort(place.short_description);
    setEditDesc(place.description);
    setEditAddress(place.address);
    setEditArea(place.village_area);
    setEditLat(place.latitude);
    setEditLng(place.longitude);
    setEditFeaturedImg(place.featured_image);
    setEditPublished(place.is_published);
    setEditFeatured(place.is_featured);
    setNewFiles([]);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updatePlace(
        editing.id,
        {
          name: editName.trim(),
          name_hi: editNameHi.trim() || null,
          category: editCategory,
          short_description: editShort.trim(),
          description: editDesc.trim(),
          address: editAddress.trim(),
          village_area: editArea.trim() || 'Bhalu Ratangarh',
          latitude: editLat,
          longitude: editLng,
          featured_image: editFeaturedImg,
          is_published: editPublished,
          is_featured: editFeatured,
        },
        newFiles
      );
      setPlaces((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditing(null);
      setNotice(`Updated "${updated.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update place.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (place: PlaceWithImages) => {
    setError(null);
    try {
      const updated = await updatePlace(place.id, { is_published: !place.is_published });
      setPlaces((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice(
        updated.is_published
          ? `"${updated.name}" is now published on the public website.`
          : `"${updated.name}" has been moved back to drafts.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to toggle publish status.');
    }
  };

  const toggleFeatured = async (place: PlaceWithImages) => {
    setError(null);
    try {
      const updated = await updatePlace(place.id, { is_featured: !place.is_featured });
      setPlaces((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice(`Updated featured status for "${updated.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured toggle.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setError(null);
    try {
      const paths = [
        confirmDelete.featured_image ?? '',
        ...confirmDelete.images.map((img) => img.image_path),
      ].filter(Boolean);
      await deletePlace(confirmDelete.id, Array.from(new Set(paths)));
      setPlaces((prev) => prev.filter((p) => p.id !== confirmDelete.id));
      setNotice(`Deleted "${confirmDelete.name}".`);
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete place.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = places.filter((p) => {
    if (statusFilter === 'published' && !p.is_published) return false;
    if (statusFilter === 'draft' && p.is_published) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.name_hi ?? '').toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.village_area.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Manage Places"
      subtitle="Edit details, toggle public visibility, set featured landmarks, or remove entries"
      actions={
        <Link
          to="/admin/places/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-3.5 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
        >
          <MapPinPlus className="h-3.5 w-3.5 text-[#D9A441]" />
          Add New Place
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

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9A441]/40 bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C27834]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search places by English or Hindi name, category, or area..."
            className="w-full rounded-xl border border-[#D9A441]/40 bg-[#FFFDF9] py-2 pl-9 pr-3 text-sm focus:border-[#702B32] focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'bg-[#702B32] text-[#FFF7E8]'
                  : 'border border-[#D9A441]/50 bg-[#FFF7E8] text-[#6B5449]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#6B5449]">Loading places...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9A441]/60 bg-white p-10 text-center">
          <MapPinned className="mx-auto h-8 w-8 text-[#C27834]" />
          <p className="mt-2 font-display text-base font-bold text-[#702B32]">
            No CMS places match your filter
          </p>
          <Link
            to="/admin/places/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8]"
          >
            <MapPinPlus className="h-4 w-4 text-[#D9A441]" />
            Add First Place
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((place) => (
            <article
              key={place.id}
              className="flex flex-col gap-4 rounded-2xl border border-[#D9A441]/40 bg-white p-4 shadow-xs sm:flex-row"
            >
              <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#D9A441]/30 bg-[#FFF7E8] sm:w-36">
                {place.featured_image ? (
                  <img
                    src={resolveGalleryImageUrl(place.featured_image)}
                    alt={place.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#C27834]">
                    <MapPinned className="h-7 w-7" />
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FFF0D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#702B32]">
                      {place.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        place.is_published
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {place.is_published ? 'Published' : 'Draft'}
                    </span>
                    {place.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#702B32] px-2.5 py-0.5 text-[11px] font-semibold text-[#D9A441]">
                        <Star className="h-3 w-3" /> Featured
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 truncate font-display text-base font-bold text-[#30251F]">
                    {place.name}
                  </h3>
                  {place.name_hi && (
                    <p className="truncate text-xs font-medium text-[#702B32]">{place.name_hi}</p>
                  )}
                  <p className="mt-1 line-clamp-2 text-xs text-[#6B5449]">
                    {place.short_description}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-[#6B5449]">
                    {place.latitude !== null && place.longitude !== null
                      ? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}`
                      : 'Coordinates pending'}{' '}
                    • {place.images.length} photo(s)
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9A441]/25 pt-2.5">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => void togglePublish(place)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/50 px-2.5 py-1 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
                    >
                      {place.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Publish
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFeatured(place)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/50 px-2.5 py-1 text-xs font-semibold text-[#6B5449] hover:bg-[#FFF0D6]"
                    >
                      <Star className="h-3.5 w-3.5 text-[#D9A441]" />
                      {place.is_featured ? 'Unfeature' : 'Feature'}
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${place.name}`}
                      onClick={() => openEdit(place)}
                      className="rounded-lg border border-[#D9A441]/50 p-1.5 text-[#30251F] hover:bg-[#FFF0D6]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${place.name}`}
                      onClick={() => setConfirmDelete(place)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Place Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-place-heading"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4"
        >
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-[#D9A441] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="edit-place-heading" className="font-display text-lg font-bold text-[#702B32]">
                Edit Place: {editing.name}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#6B5449] hover:bg-[#FFF0D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Place Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Hindi Name</label>
                  <input
                    type="text"
                    value={editNameHi}
                    onChange={(e) => setEditNameHi(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as PlaceCmsCategory)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  >
                    {PLACE_CMS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Village / Area</label>
                  <input
                    type="text"
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Address</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">
                  Short Description
                </label>
                <input
                  type="text"
                  required
                  value={editShort}
                  onChange={(e) => setEditShort(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">
                  Detailed Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#6B5449]">
                  Update Map Pin ({editLat?.toFixed(5) ?? '—'}, {editLng?.toFixed(5) ?? '—'})
                </label>
                <AdminMapPicker
                  latitude={editLat}
                  longitude={editLng}
                  onChange={(lat, lng) => {
                    setEditLat(lat);
                    setEditLng(lng);
                  }}
                  heightClass="h-[230px]"
                />
              </div>

              {editing.images.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#6B5449]">
                    Choose Featured Image
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {editing.images.map((img) => {
                      const active = editFeaturedImg === img.image_path;
                      return (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setEditFeaturedImg(img.image_path)}
                          className={`overflow-hidden rounded-xl border-2 ${
                            active ? 'border-[#702B32]' : 'border-[#D9A441]/30'
                          }`}
                        >
                          <img
                            src={resolveGalleryImageUrl(img.image_path)}
                            alt={img.caption ?? editing.name}
                            className="h-16 w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">
                  Upload Additional Images
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
                  className="mt-1 block w-full text-xs text-[#6B5449]"
                />
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#30251F]">
                  <input
                    type="checkbox"
                    checked={editPublished}
                    onChange={(e) => setEditPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#702B32]"
                  />
                  Published
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#30251F]">
                  <input
                    type="checkbox"
                    checked={editFeatured}
                    onChange={(e) => setEditFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#D9A441]"
                  />
                  Featured on Home
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-[#D9A441]/50 px-4 py-2 text-xs font-semibold text-[#6B5449]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#702B32] px-5 py-2 text-xs font-semibold text-[#FFF7E8]"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-place-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-2xl">
            <h3 id="delete-place-heading" className="font-display text-lg font-bold text-[#702B32]">
              Delete Place?
            </h3>
            <p className="mt-2 text-sm text-[#6B5449]">
              This will permanently remove <strong>{confirmDelete.name}</strong> and its uploaded
              place photographs.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="rounded-xl border border-[#D9A441]/50 px-4 py-2 text-xs font-semibold text-[#6B5449]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
