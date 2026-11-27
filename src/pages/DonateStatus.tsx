import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Hourglass,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  fetchDonationStatusByOrderId,
  type DonationStatusResponse,
} from '../services/donationService';
import {
  DEFAULT_NON_80G_NOTICE,
  downloadDonationReceipt,
  formatInr,
  formatReceiptDate,
} from '../utils/receiptGenerator';
import { PENDING_DONATION_STORAGE_KEY } from './Donate';

function getStoredOrderId(): string {
  try {
    const raw = window.sessionStorage.getItem(PENDING_DONATION_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw) as { orderId?: string };
    return parsed?.orderId ?? '';
  } catch {
    return '';
  }
}

export default function DonateStatus() {
  const [searchParams] = useSearchParams();
  const orderId = (searchParams.get('orderId') ?? '').trim() || getStoredOrderId();

  const [statusData, setStatusData] = useState<DonationStatusResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(
    orderId ? null : 'No donation order ID was provided.',
  );

  const loadStatus = useCallback(
    async (isManualRefresh = false) => {
      if (!orderId) return;
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const result = await fetchDonationStatusByOrderId(orderId);
        setStatusData(result);
        if (result.verified) {
          try {
            window.sessionStorage.removeItem(PENDING_DONATION_STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to fetch payment status.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId],
  );

  useEffect(() => {
    void loadStatus(false);
  }, [loadStatus]);

  return (
    <div className="bg-[#FFF7E8] py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/donate"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#702B32] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Village Donations
        </Link>

        <div className="mt-6 rounded-2xl border border-[#EAD8B5] bg-[#FFFDF8] p-6 shadow-md sm:p-8">
          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#702B32]" />
              <p className="mt-3 text-sm font-semibold text-[#702B32]">
                Verifying payment status with server...
              </p>
            </div>
          ) : error ? (
            <div className="py-6 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
              <h1 className="font-display mt-3 text-xl font-bold text-[#702B32]">
                Unable to Load Payment Status
              </h1>
              <p className="mt-2 text-sm text-[#5E493C]">{error}</p>
              <div className="mt-6 flex justify-center gap-3">
                {orderId && (
                  <button
                    type="button"
                    onClick={() => void loadStatus(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2.5 text-sm font-semibold text-[#FFF7E8]"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retry
                  </button>
                )}
                <Link
                  to="/donate"
                  className="rounded-xl border border-[#D9A441] px-4 py-2.5 text-sm font-semibold text-[#702B32]"
                >
                  Return to Donate
                </Link>
              </div>
            </div>
          ) : statusData ? (
            <div>
              {/* State Header */}
              {statusData.paymentStatus === 'PAID' && statusData.verified ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                      Payment Confirmed &amp; Reconciled
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#702B32]">
                      Thank You, {statusData.donorName}!
                    </h1>
                  </div>
                </div>
              ) : statusData.paymentStatus === 'OBSERVED' ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                    <Eye className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-sky-700 uppercase">
                      Payment Observed — Awaiting Final Reconciliation
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#702B32]">
                      Alert Detected for {statusData.donorName}
                    </h1>
                  </div>
                </div>
              ) : statusData.paymentStatus === 'FAILED' ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
                    <XCircle className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-red-700 uppercase">
                      Payment Failed
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#702B32]">
                      Contribution Not Completed
                    </h1>
                  </div>
                </div>
              ) : statusData.paymentStatus === 'EXPIRED' ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-200 text-stone-700">
                    <Hourglass className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-stone-700 uppercase">
                      Payment Expired
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#702B32]">
                      UPI Checkout Session Expired
                    </h1>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Clock className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-amber-700 uppercase">
                      Payment Pending
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#702B32]">
                      Awaiting UPI Payment Confirmation
                    </h1>
                  </div>
                </div>
              )}

              {/* Contextual Status Explanation */}
              {statusData.paymentStatus === 'OBSERVED' && (
                <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-sky-900">
                  A bank credit alert has been observed for this payment. Your official receipt will
                  be issued automatically once final bank reconciliation is completed.
                </div>
              )}
              {statusData.paymentStatus === 'FAILED' && statusData.failureReason && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900">
                  {statusData.failureReason}
                </div>
              )}
              {statusData.paymentStatus === 'EXPIRED' && (
                <div className="mt-4 rounded-xl border border-stone-300 bg-stone-100 p-3.5 text-xs leading-relaxed text-stone-800">
                  This UPI payment session timed out before completion. No duplicate charge was
                  created; you can start a fresh contribution anytime.
                </div>
              )}

              {/* Amount Summary Box */}
              <div className="mt-6 rounded-xl border border-[#EAD8B5] bg-[#FFF7E8] p-5 text-center">
                <p className="text-xs font-semibold tracking-wider text-[#8C5F18] uppercase">
                  Contribution Amount
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold text-[#702B32]">
                  {formatInr(statusData.amountInr)}
                </p>
                <p className="mt-1 text-sm font-medium text-[#5E493C]">{statusData.purpose}</p>
              </div>

              {/* Details Table */}
              <dl className="mt-6 divide-y divide-[#EFE4CF] text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Donation ID</dt>
                  <dd className="font-mono text-xs font-semibold text-[#30251F]">
                    {statusData.receiptNumber}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Order ID</dt>
                  <dd className="font-mono text-xs text-[#30251F]">{statusData.orderId}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Donor Name</dt>
                  <dd className="font-semibold text-[#30251F]">{statusData.donorName}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Payment Status</dt>
                  <dd className="font-semibold text-[#30251F]">{statusData.paymentStatus}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Payment Reference</dt>
                  <dd className="font-mono text-xs text-[#30251F]">
                    {statusData.paymentId ?? 'Pending'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Transaction UTR</dt>
                  <dd className="font-mono text-xs text-[#30251F]">
                    {statusData.utr ?? 'Awaiting bank UTR'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-medium text-[#6E4E3A]">Date &amp; Time</dt>
                  <dd className="text-right text-[#30251F]">
                    {formatReceiptDate(
                      statusData.paidAt ?? statusData.verifiedAt ?? statusData.createdAt,
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-xl border-l-4 border-[#C99A3B] bg-[#FFF7E8] p-3.5 text-xs leading-relaxed text-[#5B3B1E]">
                <strong>Notice:</strong>{' '}
                {statusData.nonTaxDeductibleNotice || DEFAULT_NON_80G_NOTICE}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                {statusData.verified && statusData.paymentStatus === 'PAID' && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadDonationReceipt({
                        receiptNumber: statusData.receiptNumber,
                        donationId: statusData.donationId,
                        donorName: statusData.donorName,
                        amountInr: statusData.amountInr,
                        currency: statusData.currency,
                        purpose: statusData.purpose,
                        orderId: statusData.orderId,
                        paymentId: statusData.paymentId,
                        utr: statusData.utr,
                        paidAt: statusData.paidAt,
                        verifiedAt: statusData.verifiedAt,
                        createdAt: statusData.createdAt,
                        paymentMethod: statusData.paymentMethod,
                        nonTaxDeductibleNotice: statusData.nonTaxDeductibleNotice,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26]"
                  >
                    <Download className="h-4 w-4" />
                    Download Official Receipt
                  </button>
                )}

                {(statusData.paymentStatus === 'PENDING' ||
                  statusData.paymentStatus === 'OBSERVED') && (
                  <>
                    <button
                      type="button"
                      onClick={() => void loadStatus(true)}
                      disabled={refreshing}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                      Refresh Status
                    </button>
                    {statusData.paymentStatus === 'PENDING' && statusData.checkoutUrl && (
                      <a
                        href={statusData.checkoutUrl}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#D9A441] px-5 py-3 text-sm font-semibold text-[#702B32] transition hover:bg-[#FFF7E8]"
                      >
                        Open UPI Checkout
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </>
                )}

                <Link
                  to="/donate"
                  className="rounded-xl border border-[#D9A441] px-5 py-3 text-sm font-semibold text-[#702B32] transition hover:bg-[#FFF7E8]"
                >
                  {statusData.paymentStatus === 'FAILED' || statusData.paymentStatus === 'EXPIRED'
                    ? 'Try Again'
                    : 'Make Another Contribution'}
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
