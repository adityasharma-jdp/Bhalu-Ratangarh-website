import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  HeartHandshake,
  IndianRupee,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  createDonationOrder,
  DONATION_PURPOSE_OPTIONS,
  fetchDonationReceiptByOrderId,
  fetchPublicDonationSummary,
  SUGGESTED_DONATION_AMOUNTS,
  verifyDonationPayment,
  type DonationPurposeOption,
  type DonationReceiptResponse,
  type PublicDonationSummary,
} from '../services/donationService';
import {
  DEFAULT_NON_80G_NOTICE,
  downloadDonationReceipt,
  formatInr,
  formatReceiptDate,
} from '../utils/receiptGenerator';

const PENDING_DONATION_STORAGE_KEY = 'bhalu_pending_donation_order';

interface PendingCheckoutSession {
  orderId: string;
  receiptNumber: string;
  amountInr: number;
  purpose: string;
  donorName: string;
  createdAt: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckoutInstance;
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function readPendingSession(): PendingCheckoutSession | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_DONATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingCheckoutSession;
    return parsed?.orderId ? parsed : null;
  } catch {
    return null;
  }
}

function savePendingSession(session: PendingCheckoutSession | null): void {
  try {
    if (!session) {
      window.sessionStorage.removeItem(PENDING_DONATION_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(PENDING_DONATION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export default function Donate() {
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [selectedAmount, setSelectedAmount] = useState<number | 'custom'>(501);
  const [customAmount, setCustomAmount] = useState('');
  const [purpose, setPurpose] = useState<DonationPurposeOption>('General Village Development');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<DonationReceiptResponse | null>(null);
  const [pendingSession, setPendingSession] = useState<PendingCheckoutSession | null>(null);

  const [summary, setSummary] = useState<PublicDonationSummary>({
    total_collected_inr: 0,
    verified_transactions_count: 0,
    verified_donors_count: 0,
    by_purpose: [],
    recent_verified: [],
  });
  const [summaryLoading, setSummaryLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await fetchPublicDonationSummary();
      setSummary(data);
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const checkPendingOrderStatus = useCallback(
    async (orderId: string) => {
      setVerifying(true);
      setErrorMessage(null);
      try {
        const result = await fetchDonationReceiptByOrderId(orderId);
        if (result.verified) {
          setReceipt(result);
          savePendingSession(null);
          setPendingSession(null);
          setStatusNotice('Your contribution has been verified and recorded.');
          await loadSummary();
        } else if (result.paymentStatus === 'failed') {
          savePendingSession(null);
          setPendingSession(null);
          setErrorMessage(
            result.failureReason ?? 'The previous payment attempt did not succeed. You may try again.',
          );
        } else {
          setStatusNotice(
            `Order ${result.razorpayOrderId} is currently "${result.paymentStatus}". If money was debited, it will update automatically once Razorpay confirms via webhook.`,
          );
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to check payment status.');
      } finally {
        setVerifying(false);
      }
    },
    [loadSummary],
  );

  useEffect(() => {
    void loadSummary();
    const pending = readPendingSession();
    if (pending) {
      setPendingSession(pending);
      void checkPendingOrderStatus(pending.orderId);
    }
  }, [checkPendingOrderStatus, loadSummary]);

  const effectiveAmount =
    selectedAmount === 'custom' ? Number(customAmount.trim()) : selectedAmount;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setStatusNotice(null);

    if (!donorName.trim() || donorName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!donorPhone.trim() || donorPhone.replace(/\D/g, '').length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 1 || effectiveAmount > 500000) {
      setErrorMessage('Please choose or enter a valid donation amount between ₹1 and ₹5,00,000.');
      return;
    }

    setSubmitting(true);
    try {
      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout. Please check your internet connection.');
      }

      const order = await createDonationOrder({
        donorName: donorName.trim(),
        donorPhone: donorPhone.trim(),
        donorEmail: donorEmail.trim() || undefined,
        amountInr: effectiveAmount,
        purpose,
        notes: notes.trim() || undefined,
      });

      const sessionSnapshot: PendingCheckoutSession = {
        orderId: order.orderId,
        receiptNumber: order.receiptNumber,
        amountInr: order.amountInr,
        purpose: order.purpose,
        donorName: order.donorName,
        createdAt: new Date().toISOString(),
      };
      savePendingSession(sessionSnapshot);
      setPendingSession(sessionSnapshot);

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: 'Bhalu Ratangarh Village Fund',
        description: order.purpose,
        order_id: order.orderId,
        prefill: {
          name: order.donorName,
          email: order.donorEmail ?? undefined,
          contact: order.donorPhone,
        },
        notes: {
          receipt_number: order.receiptNumber,
          purpose: order.purpose,
        },
        theme: {
          color: '#702B32',
        },
        handler: async (response) => {
          setVerifying(true);
          setErrorMessage(null);
          try {
            const verifiedReceipt = await verifyDonationPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setReceipt(verifiedReceipt);
            if (verifiedReceipt.verified) {
              savePendingSession(null);
              setPendingSession(null);
              setStatusNotice('Thank you! Your contribution is verified on our server.');
              await loadSummary();
            } else {
              setStatusNotice(
                `Payment is currently ${verifiedReceipt.paymentStatus}. You can re-check status shortly.`,
              );
            }
          } catch (verifyErr) {
            setErrorMessage(
              verifyErr instanceof Error
                ? verifyErr.message
                : 'Payment verification failed on the server.',
            );
          } finally {
            setVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setStatusNotice(
              'Checkout closed before completion. You can check the status or start a new contribution anytime.',
            );
          },
        },
      });

      rzp.on('payment.failed', (failure) => {
        setErrorMessage(
          failure.error?.description ?? 'Payment failed. Please try another payment method.',
        );
      });

      rzp.open();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to initiate donation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#FFF7E8] pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b-2 border-[#D9A441]/50 bg-gradient-to-br from-[#702B32] via-[#5A1F26] to-[#3B1418] py-14 text-[#FFF7E8]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/60 bg-[#FFF7E8]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F4D284] uppercase">
              <HeartHandshake className="h-3.5 w-3.5" />
              Village Development Fund • Test Mode Ready
            </span>
            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#FFF7E8] sm:text-4xl lg:text-5xl">
              Support the Development of Bhalu Ratangarh
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#F5E7CE] sm:text-lg">
              Every contribution can help support our village development initiatives.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-[#EAD8B5]">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF7E8]/10 px-3 py-1.5">
                <ShieldCheck className="h-4 w-4 text-[#D9A441]" />
                Server-verified Razorpay Checkout
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF7E8]/10 px-3 py-1.5">
                <Sparkles className="h-4 w-4 text-[#D9A441]" />
                Instant Official Receipt
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Pending session recovery banner (handles browser refresh mid-checkout) */}
        {pendingSession && !receipt?.verified && (
          <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#D9A441] bg-[#FFFDF8] p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B85C38]" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#702B32]">
                  Pending Checkout Detected ({pendingSession.receiptNumber})
                </h2>
                <p className="mt-1 text-xs text-[#5E493C]">
                  Order <code className="font-mono">{pendingSession.orderId}</code> for{' '}
                  <strong>{formatInr(pendingSession.amountInr)}</strong> ({pendingSession.purpose})
                  was started in this browser session.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void checkPendingOrderStatus(pendingSession.orderId)}
                disabled={verifying}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-4 py-2 text-xs font-semibold text-[#FFF7E8] transition hover:bg-[#5A1F26] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${verifying ? 'animate-spin' : ''}`} />
                Check Payment Status
              </button>
              <button
                type="button"
                onClick={() => {
                  savePendingSession(null);
                  setPendingSession(null);
                }}
                className="rounded-xl border border-[#EAD8B5] px-3 py-2 text-xs font-semibold text-[#5E493C] hover:bg-[#F8EEDB]"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Donation Form or Verified Receipt */}
          <div className="lg:col-span-7">
            {receipt?.verified ? (
              <div className="rounded-2xl border-2 border-[#C99A3B] bg-[#FFFDF8] p-6 shadow-md sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                      Payment Verified
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#702B32]">
                      Thank You, {receipt.donorName}!
                    </h2>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#EAD8B5] bg-[#FFF7E8] p-5 text-center">
                  <p className="text-xs font-semibold tracking-wider text-[#8C5F18] uppercase">
                    Verified Contribution
                  </p>
                  <p className="font-display mt-1 text-3xl font-extrabold text-[#702B32]">
                    {formatInr(receipt.amountInr)}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#5E493C]">{receipt.purpose}</p>
                </div>

                <dl className="mt-6 divide-y divide-[#EFE4CF] text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-medium text-[#6E4E3A]">Receipt Number</dt>
                    <dd className="font-mono font-semibold text-[#30251F]">{receipt.receiptNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-medium text-[#6E4E3A]">Transaction ID</dt>
                    <dd className="font-mono text-xs text-[#30251F]">
                      {receipt.razorpayPaymentId ?? receipt.razorpayOrderId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-medium text-[#6E4E3A]">Payment Date</dt>
                    <dd className="text-right text-[#30251F]">
                      {formatReceiptDate(receipt.verifiedAt ?? receipt.createdAt)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 rounded-xl border-l-4 border-[#C99A3B] bg-[#FFF7E8] p-3.5 text-xs leading-relaxed text-[#5B3B1E]">
                  <strong>Notice:</strong>{' '}
                  {receipt.nonTaxDeductibleNotice || DEFAULT_NON_80G_NOTICE}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => downloadDonationReceipt(receipt)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26]"
                  >
                    <Download className="h-4 w-4" />
                    Download Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      setStatusNotice(null);
                      setErrorMessage(null);
                    }}
                    className="rounded-xl border border-[#D9A441] px-5 py-3 text-sm font-semibold text-[#702B32] transition hover:bg-[#FFF7E8]"
                  >
                    Make Another Contribution
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[#EAD8B5] bg-[#FFFDF8] p-6 shadow-sm sm:p-8"
              >
                <div className="border-b border-[#EFE4CF] pb-4">
                  <h2 className="font-display text-xl font-bold text-[#702B32]">
                    Village Development Contribution
                  </h2>
                  <p className="mt-1 text-sm text-[#6E4E3A]">
                    Select a contribution amount and purpose. Payments are processed securely via Razorpay.
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {statusNotice && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{statusNotice}</span>
                  </div>
                )}

                {/* Suggested Amounts */}
                <div className="mt-6">
                  <label className="block text-sm font-semibold text-[#30251F]">
                    Donation Amount (INR) <span className="text-red-600">*</span>
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {SUGGESTED_DONATION_AMOUNTS.map((amount) => {
                      const active = selectedAmount === amount;
                      return (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => setSelectedAmount(amount)}
                          className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                            active
                              ? 'border-[#702B32] bg-[#702B32] text-[#FFF7E8] shadow-sm'
                              : 'border-[#E2CFA8] bg-[#FFF7E8] text-[#30251F] hover:border-[#C99A3B]'
                          }`}
                        >
                          ₹{amount.toLocaleString('en-IN')}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setSelectedAmount('custom')}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                        selectedAmount === 'custom'
                          ? 'border-[#702B32] bg-[#702B32] text-[#FFF7E8] shadow-sm'
                          : 'border-[#E2CFA8] bg-[#FFF7E8] text-[#30251F] hover:border-[#C99A3B]'
                      }`}
                    >
                      Custom
                    </button>
                  </div>

                  {selectedAmount === 'custom' && (
                    <div className="mt-3">
                      <label htmlFor="custom-amount" className="sr-only">
                        Custom amount in INR
                      </label>
                      <div className="relative">
                        <IndianRupee className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C5F18]" />
                        <input
                          id="custom-amount"
                          type="number"
                          min={1}
                          max={500000}
                          step="1"
                          placeholder="Enter custom amount (e.g. 5100)"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="w-full rounded-xl border border-[#DFC99E] bg-white py-2.5 pr-4 pl-9 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Donation Purpose */}
                <div className="mt-5">
                  <label htmlFor="donation-purpose" className="block text-sm font-semibold text-[#30251F]">
                    Donation Purpose <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="donation-purpose"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value as DonationPurposeOption)}
                    className="mt-2 w-full rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                  >
                    {DONATION_PURPOSE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Donor Details */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="donor-name" className="block text-sm font-semibold text-[#30251F]">
                      Donor Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="donor-name"
                      type="text"
                      required
                      maxLength={120}
                      placeholder="Your full name"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="donor-phone" className="block text-sm font-semibold text-[#30251F]">
                      Mobile Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="donor-phone"
                      type="tel"
                      required
                      maxLength={20}
                      placeholder="10-digit mobile number"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="donor-email" className="block text-sm font-semibold text-[#30251F]">
                    Email Address <span className="text-xs font-normal text-[#7A604B]">(Optional)</span>
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    maxLength={180}
                    placeholder="name@example.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                  />
                </div>

                <div className="mt-4">
                  <label htmlFor="donor-notes" className="block text-sm font-semibold text-[#30251F]">
                    Dedication / Note <span className="text-xs font-normal text-[#7A604B]">(Optional)</span>
                  </label>
                  <textarea
                    id="donor-notes"
                    rows={2}
                    maxLength={500}
                    placeholder="Any message for the village committee..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#DFC99E] bg-white px-3.5 py-2 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
                  />
                </div>

                <div className="mt-5 rounded-xl bg-[#FFF7E8] p-3.5 text-xs leading-relaxed text-[#5E493C]">
                  {DEFAULT_NON_80G_NOTICE}
                </div>

                <button
                  type="submit"
                  disabled={submitting || verifying}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#702B32] px-6 py-3.5 text-base font-bold text-[#FFF7E8] shadow-sm transition hover:bg-[#5A1F26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting || verifying ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {verifying ? 'Verifying Payment...' : 'Creating Secure Order...'}
                    </>
                  ) : (
                    <>
                      <HeartHandshake className="h-5 w-5 text-[#D9A441]" />
                      Pay Now{' '}
                      {Number.isFinite(effectiveAmount) && effectiveAmount > 0
                        ? `(${formatInr(effectiveAmount)})`
                        : ''}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Public Donation Transparency */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#EAD8B5] bg-[#FFFDF8] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#B85C38] uppercase">
                    Public Transparency
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#702B32]">
                    Verified Village Fund Summary
                  </h2>
                </div>
                <ShieldCheck className="h-6 w-6 text-[#C99A3B]" />
              </div>

              <p className="mt-2 text-xs text-[#6E4E3A]">
                Only server-verified and captured contributions are counted below. Donor phone numbers and email addresses are never published.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#EAD8B5] bg-[#FFF7E8] p-4">
                  <p className="text-xs font-medium text-[#6E4E3A]">Verified Collected</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-[#702B32]">
                    {summaryLoading ? '...' : formatInr(summary.total_collected_inr)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EAD8B5] bg-[#FFF7E8] p-4">
                  <p className="text-xs font-medium text-[#6E4E3A]">Verified Donors</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-[#702B32]">
                    {summaryLoading ? '...' : summary.verified_donors_count}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-xs font-bold tracking-wider text-[#6E4E3A] uppercase">
                  Funds by Purpose
                </h3>
                {summary.by_purpose.length === 0 ? (
                  <p className="mt-2 text-sm text-[#7A604B]">
                    Verified contributions will appear here by initiative.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {summary.by_purpose.map((item) => (
                      <li
                        key={item.purpose}
                        className="flex items-center justify-between rounded-xl border border-[#EFE4CF] bg-[#FFF7E8]/60 px-3.5 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#30251F]">{item.purpose}</p>
                          <p className="text-xs text-[#7A604B]">
                            {item.count} verified {item.count === 1 ? 'contribution' : 'contributions'}
                          </p>
                        </div>
                        <span className="font-display font-bold text-[#702B32]">
                          {formatInr(Number(item.total_inr))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {summary.recent_verified.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-bold tracking-wider text-[#6E4E3A] uppercase">
                    Recent Verified Supporters
                  </h3>
                  <ul className="mt-3 divide-y divide-[#EFE4CF]">
                    {summary.recent_verified.map((item, idx) => (
                      <li key={`${item.donor_first_name}-${idx}`} className="flex items-center justify-between py-2.5 text-sm">
                        <div>
                          <p className="font-semibold text-[#30251F]">{item.donor_first_name}</p>
                          <p className="text-xs text-[#7A604B]">{item.purpose}</p>
                        </div>
                        <span className="font-semibold text-[#702B32]">
                          {formatInr(Number(item.amount_inr))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
