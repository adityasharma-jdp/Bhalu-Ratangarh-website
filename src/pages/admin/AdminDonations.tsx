import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  IndianRupee,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  buildDonationsCsv,
  listAdminDonations,
  type DonationRow,
} from '../../services/donationService';
import {
  DEFAULT_NON_80G_NOTICE,
  downloadDonationReceipt,
  formatInr,
  formatReceiptDate,
} from '../../utils/receiptGenerator';

type StatusFilter = 'all' | 'captured' | 'pending' | 'created' | 'failed';

function StatusBadge({ status, verified }: { status: string; verified: boolean }) {
  if (verified && status === 'captured') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        Verified
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
        <XCircle className="h-3 w-3" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <Clock className="h-3 w-3" />
      {status === 'created' ? 'Initiated' : 'Pending'}
    </span>
  );
}

export default function AdminDonations() {
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listAdminDonations();
      setDonations(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load donations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDonations();
  }, [loadDonations]);

  const metrics = useMemo(() => {
    const capturedRows = donations.filter((d) => d.is_verified && d.payment_status === 'captured');
    const pendingRows = donations.filter(
      (d) => d.payment_status === 'pending' || d.payment_status === 'created',
    );
    const failedRows = donations.filter((d) => d.payment_status === 'failed');

    const totalCollected = capturedRows.reduce((sum, row) => sum + Number(row.amount_inr), 0);
    const uniqueVerifiedDonors = new Set(capturedRows.map((row) => row.donor_phone)).size;

    return {
      totalCollected,
      verifiedDonors: uniqueVerifiedDonors,
      successfulCount: capturedRows.length,
      pendingCount: pendingRows.length,
      failedCount: failedRows.length,
    };
  }, [donations]);

  const filteredDonations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return donations.filter((row) => {
      if (statusFilter !== 'all' && row.payment_status !== statusFilter) {
        return false;
      }

      const createdMs = new Date(row.created_at).getTime();
      if (fromTime !== null && createdMs < fromTime) return false;
      if (toTime !== null && createdMs > toTime) return false;

      if (!query) return true;

      const haystack = [
        row.donor_name,
        row.donor_phone,
        row.donor_email ?? '',
        row.purpose,
        row.receipt_number,
        row.razorpay_order_id,
        row.razorpay_payment_id ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [donations, fromDate, searchQuery, statusFilter, toDate]);

  function handleExportCsv() {
    const csv = buildDonationsCsv(filteredDonations);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bhalu-ratangarh-donations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <AdminLayout
      title="Donation Management"
      subtitle="Verify village development contributions, export records, and download receipts"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDonations()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2 text-xs font-semibold text-[#702B32] transition hover:bg-[#FFF7E8] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredDonations.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26] disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#D9A441]" />
            Export CSV ({filteredDonations.length})
          </button>
        </div>
      }
    >
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Total Collected</span>
            <IndianRupee className="h-4 w-4 text-[#702B32]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-[#702B32]">
            {formatInr(metrics.totalCollected)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Verified Donors</span>
            <Users className="h-4 w-4 text-[#B85C38]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-[#30251F]">
            {metrics.verifiedDonors}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Successful Txns</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-emerald-700">
            {metrics.successfulCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Pending Txns</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-amber-700">
            {metrics.pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Failed Txns</span>
            <XCircle className="h-4 w-4 text-red-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-red-700">
            {metrics.failedCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8C5F18]" />
            <input
              type="search"
              aria-label="Search donations"
              placeholder="Search donor, phone, payment ID, receipt #, purpose..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] py-2 pr-3 pl-9 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by payment status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] px-3 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="captured">Verified / Captured</option>
              <option value="pending">Pending</option>
              <option value="created">Initiated</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="From date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] px-3 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="To date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] px-3 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Donations Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#EAD8B5] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#EFE4CF] text-left text-sm">
            <thead className="bg-[#FFF7E8] text-xs font-bold tracking-wider text-[#6E4E3A] uppercase">
              <tr>
                <th className="px-4 py-3.5">Receipt &amp; Date</th>
                <th className="px-4 py-3.5">Donor Details</th>
                <th className="px-4 py-3.5">Purpose</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Razorpay IDs</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4CF]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#7A604B]">
                    Loading donations...
                  </td>
                </tr>
              ) : filteredDonations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#7A604B]">
                    No donation records match your current filters.
                  </td>
                </tr>
              ) : (
                filteredDonations.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FFFDF8]">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-mono text-xs font-bold text-[#702B32]">
                        {row.receipt_number}
                      </p>
                      <p className="mt-1 text-xs text-[#7A604B]">
                        {formatReceiptDate(row.verified_at ?? row.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-[#30251F]">{row.donor_name}</p>
                      <p className="text-xs text-[#6E4E3A]">{row.donor_phone}</p>
                      {row.donor_email && (
                        <p className="text-xs text-[#7A604B]">{row.donor_email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs font-medium text-[#30251F]">
                      {row.purpose}
                    </td>
                    <td className="px-4 py-3.5 align-top font-display font-bold text-[#702B32]">
                      {formatInr(Number(row.amount_inr))}
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono text-xs text-[#5E493C]">
                      <div>Order: {row.razorpay_order_id}</div>
                      {row.razorpay_payment_id && (
                        <div className="mt-0.5 text-[#30251F]">Pay: {row.razorpay_payment_id}</div>
                      )}
                      {row.failure_reason && (
                        <div className="mt-0.5 font-sans text-red-700">{row.failure_reason}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <StatusBadge status={row.payment_status} verified={row.is_verified} />
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      {row.is_verified && row.payment_status === 'captured' ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadDonationReceipt({
                              receiptNumber: row.receipt_number,
                              donorName: row.donor_name,
                              amountInr: Number(row.amount_inr),
                              currency: row.currency,
                              purpose: row.purpose,
                              razorpayOrderId: row.razorpay_order_id,
                              razorpayPaymentId: row.razorpay_payment_id,
                              verifiedAt: row.verified_at,
                              createdAt: row.created_at,
                              paymentMethod: row.payment_method,
                              nonTaxDeductibleNotice: DEFAULT_NON_80G_NOTICE,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441] bg-[#FFF7E8] px-2.5 py-1.5 text-xs font-semibold text-[#702B32] transition hover:bg-[#EAD8B5]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                      ) : (
                        <span className="text-xs text-[#9C8675]">Unverified</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
