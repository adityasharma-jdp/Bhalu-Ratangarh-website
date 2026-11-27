import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  IndianRupee,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  buildDonationsCsv,
  DONATION_PURPOSE_OPTIONS,
  listAdminDonations,
  type DonationRow,
} from '../../services/donationService';
import {
  DEFAULT_NON_80G_NOTICE,
  downloadDonationReceipt,
  formatInr,
  formatReceiptDate,
} from '../../utils/receiptGenerator';

type StatusFilter = 'all' | 'PAID' | 'OBSERVED' | 'PENDING' | 'FAILED' | 'EXPIRED';

function isReconciledPaid(row: DonationRow): boolean {
  return (
    row.is_verified &&
    row.payment_status === 'PAID' &&
    row.settlement_status === 'RECONCILED'
  );
}

function StatusBadge({ status, verified, settlementStatus }: {
  status: string;
  verified: boolean;
  settlementStatus: string;
}) {
  if (verified && status === 'PAID' && settlementStatus === 'RECONCILED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        Paid (Reconciled)
      </span>
    );
  }
  if (status === 'OBSERVED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
        <Eye className="h-3 w-3" />
        Observed
      </span>
    );
  }
  if (status === 'FAILED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
        <XCircle className="h-3 w-3" />
        Failed
      </span>
    );
  }
  if (status === 'EXPIRED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
        <Clock className="h-3 w-3" />
        Expired
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <Clock className="h-3 w-3" />
      Pending
    </span>
  );
}

export default function AdminDonations() {
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [purposeFilter, setPurposeFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedDonation, setSelectedDonation] = useState<DonationRow | null>(null);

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
    const reconciledRows = donations.filter(isReconciledPaid);
    const pendingRows = donations.filter((d) => d.payment_status === 'PENDING');
    const observedRows = donations.filter((d) => d.payment_status === 'OBSERVED');
    const failedRows = donations.filter(
      (d) => d.payment_status === 'FAILED' || d.payment_status === 'EXPIRED',
    );

    const totalReconciledAmount = reconciledRows.reduce(
      (sum, row) => sum + Number(row.amount_inr),
      0,
    );

    return {
      totalDonations: donations.length,
      totalReconciledAmount,
      reconciledCount: reconciledRows.length,
      pendingCount: pendingRows.length,
      observedCount: observedRows.length,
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
      if (purposeFilter !== 'all' && row.purpose !== purposeFilter) {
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
        row.order_id,
        row.payment_id ?? '',
        row.utr ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [donations, fromDate, purposeFilter, searchQuery, statusFilter, toDate]);

  const verifiedFilteredDonations = useMemo(
    () => filteredDonations.filter(isReconciledPaid),
    [filteredDonations],
  );

  function triggerCsvDownload(rows: DonationRow[], filenamePrefix: string) {
    const csv = buildDonationsCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <AdminLayout
      title="Donation Management"
      subtitle="Monitor YOUPI PG UPI contributions, reconciliation status, UTRs, and verified receipts"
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
            onClick={() =>
              triggerCsvDownload(verifiedFilteredDonations, 'bhalu-ratangarh-verified-donations')
            }
            disabled={verifiedFilteredDonations.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26] disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#D9A441]" />
            Export Verified CSV ({verifiedFilteredDonations.length})
          </button>
        </div>
      }
    >
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Reconciled Total</span>
            <IndianRupee className="h-4 w-4 text-[#702B32]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-[#702B32]">
            {formatInr(metrics.totalReconciledAmount)}
          </p>
          <p className="mt-1 text-[11px] text-[#7A604B]">
            {metrics.reconciledCount} verified of {metrics.totalDonations} total
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Total Donations</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-[#30251F]">
            {metrics.totalDonations}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Observed</span>
            <Eye className="h-4 w-4 text-sky-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-sky-700">
            {metrics.observedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Pending</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-amber-700">
            {metrics.pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8B5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6E4E3A]">
            <span>Failed / Expired</span>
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
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8C5F18]" />
            <input
              type="search"
              aria-label="Search donations"
              placeholder="Search donor name, order ID, UTR, receipt #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] py-2 pr-3 pl-9 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by payment status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] px-3 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="PAID">Paid (Reconciled)</option>
              <option value="OBSERVED">Observed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by donation purpose"
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DFC99E] bg-[#FFFDF8] px-3 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            >
              <option value="all">All Purposes</option>
              {DONATION_PURPOSE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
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
                <th className="px-4 py-3.5">Order / Payment / UTR</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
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
                        {formatReceiptDate(row.paid_at ?? row.verified_at ?? row.created_at)}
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
                      <div>Order: {row.order_id}</div>
                      {row.payment_id && (
                        <div className="mt-0.5 text-[#30251F]">Ref: {row.payment_id}</div>
                      )}
                      {row.utr && (
                        <div className="mt-0.5 font-semibold text-emerald-800">UTR: {row.utr}</div>
                      )}
                      {row.failure_reason && (
                        <div className="mt-0.5 font-sans text-red-700">{row.failure_reason}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <StatusBadge
                        status={row.payment_status}
                        verified={row.is_verified}
                        settlementStatus={row.settlement_status}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDonation(row)}
                          className="rounded-lg border border-[#EAD8B5] px-2.5 py-1.5 text-xs font-semibold text-[#5E493C] hover:bg-[#FFF7E8]"
                        >
                          Details
                        </button>
                        {isReconciledPaid(row) && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadDonationReceipt({
                                receiptNumber: row.receipt_number,
                                donationId: row.id,
                                donorName: row.donor_name,
                                amountInr: Number(row.amount_inr),
                                currency: row.currency,
                                purpose: row.purpose,
                                orderId: row.order_id,
                                paymentId: row.payment_id,
                                utr: row.utr,
                                paidAt: row.paid_at,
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
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Donation Detail Modal */}
      {selectedDonation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Donation Details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D9A441] bg-[#FFFDF8] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE4CF] pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#8C5F18]">
                  {selectedDonation.receipt_number}
                </p>
                <h2 className="font-display text-xl font-bold text-[#702B32]">
                  {selectedDonation.donor_name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelectedDonation(null)}
                className="rounded-lg p-1.5 text-[#6E4E3A] hover:bg-[#FFF7E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 divide-y divide-[#EFE4CF] text-sm">
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Amount</dt>
                <dd className="font-bold text-[#702B32]">
                  {formatInr(Number(selectedDonation.amount_inr))}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Purpose</dt>
                <dd className="font-medium text-[#30251F]">{selectedDonation.purpose}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Phone</dt>
                <dd className="text-[#30251F]">{selectedDonation.donor_phone}</dd>
              </div>
              {selectedDonation.donor_email && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-[#6E4E3A]">Email</dt>
                  <dd className="text-[#30251F]">{selectedDonation.donor_email}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Order ID</dt>
                <dd className="font-mono text-xs text-[#30251F]">{selectedDonation.order_id}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Payment Reference</dt>
                <dd className="font-mono text-xs text-[#30251F]">
                  {selectedDonation.payment_id ?? 'N/A'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">UTR</dt>
                <dd className="font-mono text-xs text-[#30251F]">
                  {selectedDonation.utr ?? 'N/A'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Status / Settlement</dt>
                <dd className="text-[#30251F]">
                  {selectedDonation.payment_status} ({selectedDonation.settlement_status})
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#6E4E3A]">Created At</dt>
                <dd className="text-[#30251F]">{formatReceiptDate(selectedDonation.created_at)}</dd>
              </div>
              {selectedDonation.paid_at && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-[#6E4E3A]">Paid At</dt>
                  <dd className="text-[#30251F]">{formatReceiptDate(selectedDonation.paid_at)}</dd>
                </div>
              )}
              {selectedDonation.notes && (
                <div className="py-2">
                  <dt className="text-[#6E4E3A]">Notes</dt>
                  <dd className="mt-1 text-xs text-[#30251F]">{selectedDonation.notes}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
