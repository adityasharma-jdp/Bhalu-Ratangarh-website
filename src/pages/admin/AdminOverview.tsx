import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Images,
  MapPinned,
  FileClock,
  Inbox,
  MapPinPlus,
  Upload,
  FileText,
  Map as MapIcon,
  Clock,
  CheckCircle2,
  EyeOff,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  getAdminDashboardOverview,
  type DashboardOverviewData,
} from '../../services/cmsService';
import { resolveGalleryImageUrl } from '../../lib/supabase';

function formatRelativeDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AdminOverview() {
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminDashboardOverview();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  return (
    <AdminLayout
      title="Admin Overview"
      subtitle="खम्मा घणी सा! Live overview of Bhalu Ratangarh CMS content & recent updates"
      actions={
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9A441]/50 bg-white px-3 py-2 text-xs font-semibold text-[#702B32] shadow-xs hover:bg-[#FFF0D6] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div>
            <p className="font-semibold">Unable to load dashboard overview</p>
            <p className="text-xs text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5449]">
              Total Uploaded Images
            </span>
            <div className="rounded-xl bg-[#FFF0D6] p-2.5 text-[#702B32]">
              <Images className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#702B32]">
            {loading ? '—' : data?.totalImages ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#6B5449]">Stored in Supabase Storage (`village-gallery`)</p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5449]">
              Total Published Places
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <MapPinned className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-emerald-800">
            {loading ? '—' : data?.publishedPlaces ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#6B5449]">Visible live on public Explore & Map</p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5449]">
              Total Draft Places
            </span>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-800">
              <FileClock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-amber-900">
            {loading ? '—' : data?.draftPlaces ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#6B5449]">Private drafts awaiting verification</p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5449]">
              Pending Submissions
            </span>
            <div className="rounded-xl bg-[#702B32]/10 p-2.5 text-[#702B32]">
              <Inbox className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#702B32]">
            {loading ? '—' : data?.pendingSubmissions ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#6B5449]">Community suggestions awaiting review</p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mt-6 rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#702B32]">Quick Actions</h2>
            <p className="text-xs text-[#6B5449]">
              Publish new heritage locations, gallery photographs, or village updates
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/admin/places/new"
            className="flex items-center gap-3 rounded-xl border border-[#702B32]/20 bg-[#702B32] p-4 text-[#FFF7E8] shadow-xs transition hover:bg-[#5E2329]"
          >
            <MapPinPlus className="h-5 w-5 shrink-0 text-[#D9A441]" />
            <div>
              <p className="text-sm font-semibold">Add New Place</p>
              <p className="text-[11px] text-[#FFF7E8]/80">Drop map pin & publish</p>
            </div>
          </Link>

          <Link
            to="/admin/gallery"
            className="flex items-center gap-3 rounded-xl border border-[#D9A441]/50 bg-[#FFF7E8] p-4 text-[#702B32] transition hover:bg-[#FFF0D6]"
          >
            <Upload className="h-5 w-5 shrink-0 text-[#C27834]" />
            <div>
              <p className="text-sm font-semibold">Upload Gallery Photos</p>
              <p className="text-[11px] text-[#6B5449]">Batch upload with optimization</p>
            </div>
          </Link>

          <Link
            to="/admin/map"
            className="flex items-center gap-3 rounded-xl border border-[#D9A441]/50 bg-[#FFF7E8] p-4 text-[#702B32] transition hover:bg-[#FFF0D6]"
          >
            <MapIcon className="h-5 w-5 shrink-0 text-[#C27834]" />
            <div>
              <p className="text-sm font-semibold">Open Location Map</p>
              <p className="text-[11px] text-[#6B5449]">Reposition village coordinates</p>
            </div>
          </Link>

          <Link
            to="/admin/village-info"
            className="flex items-center gap-3 rounded-xl border border-[#D9A441]/50 bg-[#FFF7E8] p-4 text-[#702B32] transition hover:bg-[#FFF0D6]"
          >
            <FileText className="h-5 w-5 shrink-0 text-[#C27834]" />
            <div>
              <p className="text-sm font-semibold">Edit Village Info</p>
              <p className="text-[11px] text-[#6B5449]">About copy & submissions</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Recently Added Locations & Activity Logs */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#702B32]">
              Recently Added Locations
            </h2>
            <Link to="/admin/places" className="text-xs font-semibold text-[#C27834] hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-[#6B5449]">Loading places...</p>
          ) : !data || data.recentPlaces.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#D9A441]/50 bg-[#FFF7E8]/60 p-6 text-center">
              <p className="text-sm font-medium text-[#702B32]">No CMS places added yet</p>
              <p className="mt-1 text-xs text-[#6B5449]">
                Use &ldquo;Add New Place&rdquo; with the interactive map to publish your first landmark.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#D9A441]/20">
              {data.recentPlaces.map((place) => (
                <li key={place.id} className="flex items-center gap-3 py-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#D9A441]/40 bg-[#FFF7E8]">
                    {place.featured_image ? (
                      <img
                        src={resolveGalleryImageUrl(place.featured_image)}
                        alt={place.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#C27834]">
                        <MapPinned className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#30251F]">{place.name}</p>
                    <p className="truncate text-xs text-[#6B5449]">
                      {place.category} • {place.village_area}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      place.is_published
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {place.is_published ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Draft
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#D9A441]/40 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#702B32]">Recent Activity</h2>
            <Clock className="h-4 w-4 text-[#C27834]" />
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-[#6B5449]">Loading activity logs...</p>
          ) : !data || data.recentLogs.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#D9A441]/50 bg-[#FFF7E8]/60 p-6 text-center">
              <p className="text-sm font-medium text-[#702B32]">No admin activity recorded yet</p>
              <p className="mt-1 text-xs text-[#6B5449]">
                Uploads, place edits, and publishing actions are automatically audited here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#D9A441]/20">
              {data.recentLogs.map((log) => (
                <li key={log.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#30251F]">
                      {log.action.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-[#6B5449]">
                      Target: <span className="font-mono">{log.entity_type}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#6B5449]">
                    {formatRelativeDate(log.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
