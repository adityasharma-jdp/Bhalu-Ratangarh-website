import { getSupabaseClient } from '../lib/supabase';
import type { Database } from '../types/supabase';

export const SUGGESTED_DONATION_AMOUNTS = [51, 101, 251, 501, 1001] as const;

export const DONATION_PURPOSE_OPTIONS = [
  'General Village Development',
  'Education & School Support',
  'Temple & Cultural Heritage',
  'Water & Sanitation',
  'Roads & Public Infrastructure',
  'Health & Community Welfare',
] as const;

export type DonationPurposeOption = (typeof DONATION_PURPOSE_OPTIONS)[number];

export type DonationRow = Database['public']['Tables']['donations']['Row'];

export type DonationPaymentStatus = 'PENDING' | 'OBSERVED' | 'PAID' | 'FAILED' | 'EXPIRED';

export interface CreateDonationOrderRequest {
  donorName: string;
  donorPhone: string;
  donorEmail?: string;
  amountInr: number;
  purpose: DonationPurposeOption;
  notes?: string;
}

export interface CreateDonationOrderResponse {
  donationId: string;
  orderId: string;
  paymentId: string;
  checkoutUrl: string;
  amountPaise: number;
  amountInr: number;
  currency: 'INR';
  receiptNumber: string;
  purpose: string;
  donorName: string;
}

export interface DonationStatusResponse {
  verified: boolean;
  donationId: string;
  receiptNumber: string;
  orderId: string;
  paymentId: string | null;
  donorName: string;
  amountInr: number;
  amountPaise: number;
  currency: string;
  purpose: string;
  paymentStatus: DonationPaymentStatus;
  settlementStatus: string;
  paymentMethod: string | null;
  utr: string | null;
  gateway: string;
  checkoutUrl: string | null;
  paidAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  failureReason: string | null;
  nonTaxDeductibleNotice: string;
}

export interface PublicDonationSummary {
  total_collected_inr: number;
  verified_transactions_count: number;
  verified_donors_count: number;
  by_purpose: Array<{
    purpose: string;
    total_inr: number;
    count: number;
  }>;
  recent_verified: Array<{
    donor_first_name: string;
    amount_inr: number;
    purpose: string;
    verified_at: string | null;
  }>;
}

const EMPTY_SUMMARY: PublicDonationSummary = {
  total_collected_inr: 0,
  verified_transactions_count: 0,
  verified_donors_count: 0,
  by_purpose: [],
  recent_verified: [],
};

async function parseApiResponse<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? `Request failed (${response.status})`);
  }
  return data;
}

export async function createDonationOrder(
  payload: CreateDonationOrderRequest,
): Promise<CreateDonationOrderResponse> {
  const response = await fetch('/api/donations/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<CreateDonationOrderResponse>(response);
}

export async function fetchDonationStatusByOrderId(
  orderId: string,
): Promise<DonationStatusResponse> {
  const response = await fetch(
    `/api/donations/receipt?orderId=${encodeURIComponent(orderId)}`,
    { method: 'GET' },
  );
  return parseApiResponse<DonationStatusResponse>(response);
}

export async function fetchPublicDonationSummary(): Promise<PublicDonationSummary> {
  const supabase = getSupabaseClient();
  if (!supabase) return EMPTY_SUMMARY;

  const { data, error } = await supabase.rpc('get_public_donation_summary');
  if (error || !data || typeof data !== 'object') {
    return EMPTY_SUMMARY;
  }

  const raw = data as Partial<PublicDonationSummary>;
  return {
    total_collected_inr: Number(raw.total_collected_inr ?? 0),
    verified_transactions_count: Number(raw.verified_transactions_count ?? 0),
    verified_donors_count: Number(raw.verified_donors_count ?? 0),
    by_purpose: Array.isArray(raw.by_purpose) ? raw.by_purpose : [],
    recent_verified: Array.isArray(raw.recent_verified) ? raw.recent_verified : [],
  };
}

export async function listAdminDonations(): Promise<DonationRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildDonationsCsv(rows: DonationRow[]): string {
  const headers = [
    'Receipt Number',
    'Created At',
    'Paid At',
    'Donor Name',
    'Donor Phone',
    'Donor Email',
    'Amount (INR)',
    'Purpose',
    'Payment Status',
    'Settlement Status',
    'Verified',
    'Payment Method',
    'Gateway',
    'Order ID',
    'Payment Reference',
    'UTR',
    'Failure Reason',
  ];

  const lines = rows.map((row) =>
    [
      row.receipt_number,
      row.created_at,
      row.paid_at ?? row.verified_at,
      row.donor_name,
      row.donor_phone,
      row.donor_email,
      row.amount_inr,
      row.purpose,
      row.payment_status,
      row.settlement_status,
      row.is_verified,
      row.payment_method,
      row.gateway,
      row.order_id,
      row.payment_id,
      row.utr,
      row.failure_reason,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.map(escapeCsvCell).join(','), ...lines].join('\r\n');
}
