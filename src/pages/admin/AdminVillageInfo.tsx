import { useEffect, useState, type FormEvent } from 'react';
import {
  FileText,
  Inbox,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  deleteVillageInfoSection,
  listCommunitySubmissions,
  listVillageInfo,
  updateSubmissionStatus,
  upsertVillageInfoSection,
  type CommunitySubmissionRow,
  type VillageInfoRow,
} from '../../services/cmsService';

type SubmissionStatus = 'pending' | 'reviewed' | 'approved' | 'archived';

const STATUS_BADGES: Record<SubmissionStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border border-amber-200',
  reviewed: 'bg-sky-50 text-sky-800 border border-sky-200',
  approved: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  archived: 'bg-stone-100 text-stone-700 border border-stone-200',
};

export default function AdminVillageInfo() {
  const [sections, setSections] = useState<VillageInfoRow[]>([]);
  const [submissions, setSubmissions] = useState<CommunitySubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add/Edit section modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sectionId, setSectionId] = useState('');
  const [eyebrow, setEyebrow] = useState('');
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [editableNote, setEditableNote] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<VillageInfoRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [infoRows, subRows] = await Promise.all([
        listVillageInfo(true),
        listCommunitySubmissions(),
      ]);
      setSections(infoRows);
      setSubmissions(subRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load village information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setSectionId('');
    setEyebrow('');
    setTitle('');
    setHindiTitle('');
    setBodyText('');
    setEditableNote('');
    setSortOrder(sections.length + 1);
    setIsPublished(true);
    setModalOpen(true);
  };

  const openEditModal = (row: VillageInfoRow) => {
    setEditingId(row.id);
    setSectionId(row.id);
    setEyebrow(row.eyebrow);
    setTitle(row.title);
    setHindiTitle(row.hindi_title);
    setBodyText(row.body.join('\n\n'));
    setEditableNote(row.editable_note ?? '');
    setSortOrder(row.sort_order);
    setIsPublished(row.is_published);
    setModalOpen(true);
  };

  const handleSaveSection = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const slugId = (editingId ?? sectionId)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');

    if (!slugId || !title.trim() || !hindiTitle.trim() || !eyebrow.trim()) {
      setError('Section ID, Eyebrow, English Title, and Hindi Title are required.');
      return;
    }

    const paragraphs = bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      setError('Please include at least one paragraph of content.');
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertVillageInfoSection({
        id: slugId,
        eyebrow: eyebrow.trim(),
        title: title.trim(),
        hindi_title: hindiTitle.trim(),
        body: paragraphs,
        editable_note: editableNote.trim() || null,
        sort_order: Number(sortOrder) || 1,
        is_published: isPublished,
      });

      setSections((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        const next = exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved];
        return [...next].sort((a, b) => a.sort_order - b.sort_order);
      });
      setModalOpen(false);
      setNotice(`Saved section "${saved.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save village section.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSectionPublish = async (row: VillageInfoRow) => {
    setError(null);
    try {
      const saved = await upsertVillageInfoSection({
        id: row.id,
        eyebrow: row.eyebrow,
        title: row.title,
        hindi_title: row.hindi_title,
        body: row.body,
        editable_note: row.editable_note,
        sort_order: row.sort_order,
        is_published: !row.is_published,
      });
      setSections((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      setNotice(
        saved.is_published
          ? `"${saved.title}" is now visible on the About Village page.`
          : `"${saved.title}" has been hidden from the public About page.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update visibility.');
    }
  };

  const handleDeleteSection = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteVillageInfoSection(confirmDelete.id);
      setSections((prev) => prev.filter((s) => s.id !== confirmDelete.id));
      setNotice(`Deleted section "${confirmDelete.title}".`);
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete section.');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (sub: CommunitySubmissionRow, status: SubmissionStatus) => {
    setError(null);
    try {
      const updated = await updateSubmissionStatus(sub.id, status);
      setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setNotice(`Updated submission ${sub.reference_id} to "${status}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update submission status.');
    }
  };

  return (
    <AdminLayout
      title="Manage Village Information"
      subtitle="Update heritage stories shown on the About Village page and moderate community submissions"
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-3.5 py-2 text-xs font-semibold text-[#FFF7E8] hover:bg-[#5B2127]"
        >
          <Plus className="h-3.5 w-3.5 text-[#D9A441]" />
          Add Story Section
        </button>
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

      {/* Village Info Sections */}
      <section className="rounded-2xl border border-[#D9A441]/45 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-[#702B32]" />
          <h2 className="font-display text-lg font-bold text-[#702B32]">
            About Village Story Sections ({sections.length})
          </h2>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-[#6B5449]">Loading village sections...</p>
        ) : sections.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#D9A441]/60 bg-[#FFF7E8] p-6 text-center">
            <p className="text-sm font-semibold text-[#702B32]">No village sections found</p>
            <p className="mt-1 text-xs text-[#6B5449]">
              Add a story section above to publish dynamic heritage content on the About page.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {sections.map((section) => (
              <article
                key={section.id}
                className="rounded-2xl border border-[#D9A441]/40 bg-[#FFFDF9] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C27834]">
                        {section.eyebrow}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          section.is_published
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {section.is_published ? 'Published' : 'Draft'}
                      </span>
                      <span className="text-[11px] text-[#6B5449]">Order #{section.sort_order}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#30251F]">
                      {section.title}
                    </h3>
                    <p className="text-sm font-medium text-[#702B32]">{section.hindi_title}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void toggleSectionPublish(section)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/50 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#702B32] hover:bg-[#FFF0D6]"
                    >
                      {section.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Publish
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${section.title}`}
                      onClick={() => openEditModal(section)}
                      className="rounded-lg border border-[#D9A441]/50 bg-white p-1.5 text-[#30251F] hover:bg-[#FFF0D6]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${section.title}`}
                      onClick={() => setConfirmDelete(section)}
                      className="rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-2 text-sm text-[#4A3B32]">
                  {section.body.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
                {section.editable_note && (
                  <p className="mt-3 rounded-xl bg-[#FFF0D6]/70 px-3 py-2 text-xs italic text-[#702B32]">
                    {section.editable_note}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Community Submissions Moderation */}
      <section className="mt-8 rounded-2xl border border-[#D9A441]/45 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Inbox className="h-5 w-5 text-[#702B32]" />
          <h2 className="font-display text-lg font-bold text-[#702B32]">
            Community Submissions Moderation ({submissions.length})
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6B5449]">
          Review villager place suggestions, historical corrections, and contact inquiries submitted
          from the public website.
        </p>

        {loading ? (
          <p className="mt-4 text-sm text-[#6B5449]">Loading community submissions...</p>
        ) : submissions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#D9A441]/60 bg-[#FFF7E8] p-6 text-center">
            <p className="text-sm font-medium text-[#702B32]">No community submissions yet</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {submissions.map((sub) => {
              const statusKey = (['pending', 'reviewed', 'approved', 'archived'].includes(
                sub.status
              )
                ? sub.status
                : 'pending') as SubmissionStatus;

              return (
                <article
                  key={sub.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D9A441]/35 bg-[#FFFDF9] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#702B32]">
                        {sub.reference_id}
                      </span>
                      <span className="rounded-full bg-[#FFF0D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#6B5449]">
                        {sub.kind} • {sub.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGES[statusKey]}`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#30251F]">
                      {sub.place_name ? `${sub.place_name} — ` : ''}
                      Submitted by {sub.name} ({sub.contact})
                    </p>
                    <p className="text-xs text-[#6B5449]">{sub.description}</p>
                  </div>

                  <div className="shrink-0">
                    <label className="sr-only" htmlFor={`status-${sub.id}`}>
                      Submission status for {sub.reference_id}
                    </label>
                    <select
                      id={`status-${sub.id}`}
                      value={statusKey}
                      onChange={(e) =>
                        void handleStatusChange(sub, e.target.value as SubmissionStatus)
                      }
                      className="rounded-xl border border-[#D9A441]/60 bg-white px-3 py-2 text-xs font-semibold text-[#30251F] focus:border-[#702B32] focus:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="approved">Approved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Village Section Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="section-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4"
        >
          <div className="my-8 w-full max-w-xl rounded-2xl border border-[#D9A441] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="section-modal-title" className="font-display text-lg font-bold text-[#702B32]">
                {editingId ? 'Edit Village Section' : 'Add Village Story Section'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6B5449] hover:bg-[#FFF0D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Section Slug ID</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingId)}
                    value={sectionId}
                    onChange={(e) => setSectionId(e.target.value)}
                    placeholder="heritage-chronicle"
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm disabled:bg-stone-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Sort Order</label>
                  <input
                    type="number"
                    min={1}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">Eyebrow Label</label>
                <input
                  type="text"
                  required
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                  placeholder="06 • Village Architecture"
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B5449]">Hindi Title</label>
                  <input
                    type="text"
                    required
                    value={hindiTitle}
                    onChange={(e) => setHindiTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">
                  Paragraphs (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={5}
                  required
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B5449]">
                  Footnote / Note (Optional)
                </label>
                <input
                  type="text"
                  value={editableNote}
                  onChange={(e) => setEditableNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9A441]/50 px-3 py-2 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#30251F]">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#702B32]"
                />
                Published on public About page
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#D9A441]/50 px-4 py-2 text-xs font-semibold text-[#6B5449]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#702B32] px-5 py-2 text-xs font-semibold text-[#FFF7E8]"
                >
                  {saving ? 'Saving...' : 'Save Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Section Dialog */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-section-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-2xl">
            <h3
              id="delete-section-heading"
              className="font-display text-lg font-bold text-[#702B32]"
            >
              Delete Section?
            </h3>
            <p className="mt-2 text-sm text-[#6B5449]">
              Are you sure you want to remove <strong>{confirmDelete.title}</strong>?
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
                onClick={() => void handleDeleteSection()}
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
