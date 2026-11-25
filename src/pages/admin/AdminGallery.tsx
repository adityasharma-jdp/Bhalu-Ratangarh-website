import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Upload,
  Images,
  Trash2,
  Edit3,
  CheckCircle2,
  EyeOff,
  Eye,
  AlertCircle,
  MapPin,
  Calendar,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  GALLERY_CMS_CATEGORIES,
  deleteGalleryItem,
  listAdminGallery,
  updateGalleryItem,
  uploadGalleryImages,
  type GalleryCmsCategory,
  type GalleryRow,
} from '../../services/cmsService';
import { resolveGalleryImageUrl } from '../../lib/supabase';
import { validateImageFile } from '../../utils/imageOptimizer';

interface PendingPreview {
  file: File;
  previewUrl: string;
}

export default function AdminGallery() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Upload state
  const [pendingFiles, setPendingFiles] = useState<PendingPreview[]>([]);
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GalleryCmsCategory>('Village Life');
  const [locationName, setLocationName] = useState('');
  const [capturedDate, setCapturedDate] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    completed: number;
    total: number;
    currentFile: string;
  } | null>(null);

  // Edit modal state
  const [editing, setEditing] = useState<GalleryRow | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editHindiTitle, setEditHindiTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<GalleryCmsCategory>('Village Life');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPublished, setEditPublished] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [confirmDelete, setConfirmDelete] = useState<GalleryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadGallery = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAdminGallery();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load gallery items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGallery();
  }, []);

  useEffect(() => {
    return () => {
      pendingFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [pendingFiles]);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    if (fileList.length === 0) return;

    setError(null);
    const valid: PendingPreview[] = [];
    for (const file of fileList) {
      const errMsg = validateImageFile(file);
      if (errMsg) {
        setError(errMsg);
        return;
      }
      valid.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    setPendingFiles((prev) => [...prev, ...valid]);
    e.target.value = '';
  };

  const removePendingFile = (idx: number) => {
    setPendingFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (pendingFiles.length === 0) {
      setError('Please select at least one image (JPG, PNG, or WebP) before uploading.');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('Image title and description are required.');
      return;
    }

    setUploading(true);
    setUploadProgress({
      completed: 0,
      total: pendingFiles.length,
      currentFile: pendingFiles[0].file.name,
    });

    try {
      const uploaded = await uploadGalleryImages(
        pendingFiles.map((p) => p.file),
        {
          title,
          hindiTitle,
          description,
          category,
          locationName,
          capturedDate,
          isPublished,
        },
        (completed, total, currentFile) => {
          setUploadProgress({ completed, total, currentFile });
        }
      );

      pendingFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingFiles([]);
      setTitle('');
      setHindiTitle('');
      setDescription('');
      setLocationName('');
      setCapturedDate('');
      setNotice(`Uploaded ${uploaded.length} image(s) to village-gallery successfully.`);
      await loadGallery();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const openEditModal = (row: GalleryRow) => {
    setEditing(row);
    setEditTitle(row.title);
    setEditHindiTitle(row.hindi_title ?? '');
    setEditDescription(row.description);
    setEditCategory(
      GALLERY_CMS_CATEGORIES.includes(row.category as GalleryCmsCategory)
        ? (row.category as GalleryCmsCategory)
        : 'Village Life'
    );
    setEditLocation(row.location_name ?? '');
    setEditDate(row.captured_date ?? '');
    setEditPublished(row.is_published);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setError(null);
    try {
      const updated = await updateGalleryItem(editing.id, {
        title: editTitle.trim(),
        hindi_title: editHindiTitle.trim() || null,
        description: editDescription.trim(),
        category: editCategory,
        location_name: editLocation.trim() || null,
        captured_date: editDate || null,
        is_published: editPublished,
      });
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditing(null);
      setNotice(`Updated "${updated.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update image metadata.');
    } finally {
      setSavingEdit(false);
    }
  };

  const togglePublish = async (row: GalleryRow) => {
    setError(null);
    try {
      const updated = await updateGalleryItem(row.id, {
        is_published: !row.is_published,
      });
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(
        updated.is_published
          ? `"${updated.title}" is now published on the public gallery.`
          : `"${updated.title}" has been unpublished from public view.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change publish state.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteGalleryItem(confirmDelete.id, confirmDelete.image_path);
      setItems((prev) => prev.filter((item) => item.id !== confirmDelete.id));
      setNotice(`Deleted "${confirmDelete.title}" from database and Storage.`);
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete gallery item.');
    } finally {
      setDeleting(false);
    }
  };

  const visibleItems =
    filterCategory === 'All'
      ? items
      : items.filter((item) => item.category === filterCategory);

  return (
    <AdminLayout
      title="Manage Village Gallery"
      subtitle="Upload optimized photographs to Supabase Storage (village-gallery) and control public visibility"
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

      {/* Multi-Image Upload Card */}
      <section className="rounded-2xl border border-[#D9A441]/45 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Upload className="h-5 w-5 text-[#702B32]" />
          <h2 className="font-display text-lg font-bold text-[#702B32]">
            Upload New Village Photographs
          </h2>
        </div>

        <form onSubmit={handleUploadSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="gallery-file-input"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D9A441] bg-[#FFF7E8]/70 px-6 py-8 text-center transition hover:bg-[#FFF0D6]"
            >
              <Images className="h-8 w-8 text-[#702B32]" />
              <span className="mt-2 text-sm font-semibold text-[#702B32]">
                Select single or multiple images (JPG, PNG, WebP • up to 5 MB each)
              </span>
              <span className="mt-1 text-xs text-[#6B5449]">
                Automatically resized &amp; optimized before upload to village-gallery bucket
              </span>
              <input
                id="gallery-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>

            {pendingFiles.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {pendingFiles.map((item, idx) => (
                  <div
                    key={`${item.file.name}-${idx}`}
                    className="group relative overflow-hidden rounded-xl border border-[#D9A441]/50 bg-[#FFF7E8]"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-28 w-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => removePendingFile(idx)}
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-red-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <p className="truncate px-2 py-1 text-[11px] text-[#30251F]">
                      {item.file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="gallery-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Image Title *
              </label>
              <input
                id="gallery-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Evening Aarti at Radha Krishna Temple"
                className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gallery-hindi-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Hindi Title (Optional)
              </label>
              <input
                id="gallery-hindi-title"
                type="text"
                value={hindiTitle}
                onChange={(e) => setHindiTitle(e.target.value)}
                placeholder="राधा कृष्ण मंदिर संध्या आरती"
                className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gallery-category"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Category *
              </label>
              <select
                id="gallery-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCmsCategory)}
                className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
              >
                {GALLERY_CMS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gallery-location"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
                >
                  Location in Village
                </label>
                <input
                  id="gallery-location"
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Ratangarh Chowk"
                  className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gallery-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
                >
                  Photo Date
                </label>
                <input
                  id="gallery-date"
                  type="date"
                  value={capturedDate}
                  onChange={(e) => setCapturedDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="gallery-description"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
            >
              Description *
            </label>
            <textarea
              id="gallery-description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the festival, temple courtyard, landscape, or village scene..."
              className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#30251F]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#702B32]"
              />
              Publish immediately to public website gallery
            </label>

            <button
              type="submit"
              disabled={uploading || pendingFiles.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-6 py-2.5 text-sm font-semibold text-[#FFF7E8] shadow-xs transition hover:bg-[#5B2127] disabled:opacity-50"
            >
              <Upload className="h-4 w-4 text-[#D9A441]" />
              {uploading
                ? `Uploading (${uploadProgress?.completed ?? 0}/${uploadProgress?.total ?? 0})...`
                : `Upload ${pendingFiles.length || ''} Photo${pendingFiles.length === 1 ? '' : 's'}`}
            </button>
          </div>

          {uploadProgress && (
            <div className="rounded-xl bg-[#FFF7E8] p-3">
              <div className="flex justify-between text-xs font-medium text-[#702B32]">
                <span>Optimizing &amp; uploading: {uploadProgress.currentFile}</span>
                <span>
                  {uploadProgress.completed} / {uploadProgress.total}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#D9A441]/30">
                <div
                  className="h-full bg-[#702B32] transition-all"
                  style={{
                    width: `${Math.round(
                      (uploadProgress.completed / Math.max(1, uploadProgress.total)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Managed Gallery List */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#702B32]">
            Gallery Library ({visibleItems.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {['All', ...GALLERY_CMS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  filterCategory === cat
                    ? 'bg-[#702B32] text-[#FFF7E8]'
                    : 'border border-[#D9A441]/50 bg-white text-[#6B5449] hover:bg-[#FFF0D6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-[#6B5449]">Loading gallery items...</p>
        ) : visibleItems.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[#D9A441]/60 bg-white p-10 text-center">
            <Images className="mx-auto h-8 w-8 text-[#C27834]" />
            <p className="mt-2 font-display text-base font-bold text-[#702B32]">
              No gallery uploads in this category
            </p>
            <p className="mt-1 text-xs text-[#6B5449]">
              Upload new village photographs above to see them here and on the public gallery.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#D9A441]/40 bg-white shadow-xs"
              >
                <div className="relative h-52 overflow-hidden bg-[#FFF7E8]">
                  <img
                    src={resolveGalleryImageUrl(item.image_path)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
                      item.is_published
                        ? 'bg-emerald-700 text-white'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.is_published ? 'Published' : 'Draft'}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-base font-bold text-[#30251F]">
                    {item.title}
                  </h3>
                  {item.hindi_title && (
                    <p className="text-xs font-medium text-[#702B32]">{item.hindi_title}</p>
                  )}
                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-[#6B5449]">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#6B5449]">
                    {item.location_name && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#C27834]" />
                        {item.location_name}
                      </span>
                    )}
                    {item.captured_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#C27834]" />
                        {item.captured_date}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#D9A441]/25 pt-3">
                    <button
                      type="button"
                      onClick={() => void togglePublish(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/50 px-2.5 py-1.5 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
                    >
                      {item.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Publish
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => openEditModal(item)}
                        className="rounded-lg border border-[#D9A441]/50 p-1.5 text-[#30251F] hover:bg-[#FFF0D6]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => setConfirmDelete(item)}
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
      </section>

      {/* Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-gallery-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#D9A441] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="edit-gallery-heading" className="font-display text-lg font-bold text-[#702B32]">
                Edit Gallery Image
              </h3>
              <button
                type="button"
                aria-label="Close edit modal"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#6B5449] hover:bg-[#FFF0D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Hindi Title</label>
                <input
                  type="text"
                  value={editHindiTitle}
                  onChange={(e) => setEditHindiTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as GalleryCmsCategory)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  >
                    {GALLERY_CMS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#30251F]">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#702B32]"
                />
                Published on public website
              </label>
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
                  disabled={savingEdit}
                  className="rounded-xl bg-[#702B32] px-5 py-2 text-xs font-semibold text-[#FFF7E8]"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-gallery-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-2xl">
            <h3 id="delete-gallery-heading" className="font-display text-lg font-bold text-[#702B32]">
              Delete Photograph?
            </h3>
            <p className="mt-2 text-sm text-[#6B5449]">
              This will permanently delete <span className="font-semibold">{confirmDelete.title}</span>{' '}
              from the database and remove the image from Supabase Storage.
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
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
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
