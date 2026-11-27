import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/supabase.js';
import {
  generateOrderId,
  generateReceiptNumber,
  validateCreateOrderInput,
  ValidationError,
} from './donationValidation.js';
import {
  mapYoupiStatusToDonationState,
  resolveSiteOrigin,
  verifyYoupiWebhookSignature,
  type DonationPaymentStatus,
  type DonationSettlementStatus,
  type YoupiClient,
} from './youpi.js';

export interface DonationServiceDeps {
  supabase: SupabaseClient<Database>;
  youpi: YoupiClient;
}

export interface DonationStatusPayload {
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
  settlementStatus: DonationSettlementStatus;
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

export const NON_TAX_DEDUCTIBLE_NOTICE =
  'Voluntary village development contribution. This receipt is an acknowledgement of payment only and does not claim 80G or any tax-exemption benefit.';

type DonationRow = Database['public']['Tables']['donations']['Row'];

function toStatusPayload(row: DonationRow): DonationStatusPayload {
  const isVerified =
    row.is_verified && row.payment_status === 'PAID' && row.settlement_status === 'RECONCILED';

  return {
    verified: isVerified,
    donationId: row.id,
    receiptNumber: row.receipt_number,
    orderId: row.order_id,
    paymentId: row.payment_id,
    donorName: row.donor_name,
    amountInr: Number(row.amount_inr),
    amountPaise: row.amount_paise,
    currency: row.currency,
    purpose: row.purpose,
    paymentStatus: row.payment_status as DonationPaymentStatus,
    settlementStatus: row.settlement_status as DonationSettlementStatus,
    paymentMethod: row.payment_method,
    utr: row.utr,
    gateway: row.gateway,
    checkoutUrl: row.checkout_url,
    paidAt: row.paid_at,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    failureReason: row.failure_reason,
    nonTaxDeductibleNotice: NON_TAX_DEDUCTIBLE_NOTICE,
  };
}

export async function handleCreateOrder(deps: DonationServiceDeps, rawBody: unknown) {
  const input = validateCreateOrderInput(rawBody);
  const receiptNumber = generateReceiptNumber();
  const orderId = generateOrderId();
  const amountString = (input.amountPaise / 100).toFixed(2);
  const returnUrl = `${resolveSiteOrigin()}/donate/status?orderId=${encodeURIComponent(orderId)}`;

  // Persist pending donation before calling YOUPI PG
  const { data: createdRow, error: insertError } = await deps.supabase
    .from('donations')
    .insert({
      receipt_number: receiptNumber,
      donor_name: input.donorName,
      donor_phone: input.donorPhone,
      donor_email: input.donorEmail,
      amount_paise: input.amountPaise,
      currency: 'INR',
      purpose: input.purpose,
      notes: input.notes,
      order_id: orderId,
      payment_status: 'PENDING',
      settlement_status: 'NOT_APPLICABLE',
      gateway: 'YOUPI_PG',
      is_verified: false,
    })
    .select('*')
    .single();

  if (insertError || !createdRow) {
    throw new Error(insertError?.message ?? 'Failed to persist pending donation.');
  }

  let session;
  try {
    session = await deps.youpi.createPayment({
      orderId,
      amount: amountString,
      currency: 'INR',
      method: 'UPI',
      idempotencyKey: orderId,
      customer: {
        name: input.donorName,
        email: input.donorEmail ?? undefined,
        phoneNumber: input.donorPhone,
      },
      description: `${input.purpose} (${receiptNumber})`,
      returnUrl,
      metadata: {
        donation_id: createdRow.id,
        receipt_number: receiptNumber,
        purpose: input.purpose,
      },
    });
  } catch (err) {
    await deps.supabase
      .from('donations')
      .update({
        payment_status: 'FAILED',
        failure_reason: err instanceof Error ? err.message : 'Failed to create YOUPI PG session.',
      })
      .eq('id', createdRow.id);
    throw err;
  }

  const returnedAmountPaise = Number(session.amountPaise);
  if (
    session.orderId !== orderId ||
    session.currency !== 'INR' ||
    !Number.isFinite(returnedAmountPaise) ||
    returnedAmountPaise !== input.amountPaise
  ) {
    throw new Error('YOUPI PG session amount or order mismatch.');
  }

  const { data: updatedRow, error: updateError } = await deps.supabase
    .from('donations')
    .update({
      payment_id: session.paymentId,
      checkout_url: session.checkoutUrl,
    })
    .eq('id', createdRow.id)
    .select('*')
    .single();

  if (updateError || !updatedRow) {
    throw new Error(updateError?.message ?? 'Failed to save YOUPI PG session reference.');
  }

  return {
    donationId: updatedRow.id,
    orderId: updatedRow.order_id,
    paymentId: session.paymentId,
    checkoutUrl: session.checkoutUrl,
    amountPaise: input.amountPaise,
    amountInr: input.amountInr,
    currency: 'INR' as const,
    receiptNumber,
    purpose: input.purpose,
    donorName: input.donorName,
  };
}

interface YoupiWebhookBody {
  event?: string;
  deliveryId?: string;
  timestamp?: number;
  paymentId?: string;
  orderId?: string;
  amount?: string;
  amountPaise?: number | string;
  currency?: string;
  method?: string;
  utr?: string;
  completedAt?: string;
  settlementState?: string;
  reason?: string;
  error?: string;
}

export async function handleYoupiWebhook(
  deps: DonationServiceDeps,
  params: {
    rawBody: string;
    signature: string;
    signatureV2?: string | null;
    timestamp?: string | null;
    deliveryIdHeader?: string | null;
    eventHeader?: string | null;
  },
) {
  if (!deps.youpi.webhookSecret) {
    throw new Error('YOUPI_WEBHOOK_SECRET is not configured.');
  }

  const valid = verifyYoupiWebhookSignature({
    rawBody: params.rawBody,
    signature: params.signature,
    signatureV2: params.signatureV2,
    timestamp: params.timestamp,
    secret: deps.youpi.webhookSecret,
  });

  if (!valid) {
    const err = new Error('Invalid YOUPI PG webhook signature.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }

  let parsed: YoupiWebhookBody;
  try {
    parsed = JSON.parse(params.rawBody) as YoupiWebhookBody;
  } catch {
    throw new ValidationError('Invalid JSON webhook payload.');
  }

  const eventType = (parsed.event ?? params.eventHeader ?? 'unknown').trim().toUpperCase();
  const orderId = typeof parsed.orderId === 'string' ? parsed.orderId.trim() : null;
  const paymentId = typeof parsed.paymentId === 'string' ? parsed.paymentId.trim() : null;
  const utr = typeof parsed.utr === 'string' && parsed.utr.trim() ? parsed.utr.trim() : null;

  const fallbackHash = createHash('sha256').update(params.rawBody).digest('hex').slice(0, 24);
  const deliveryId =
    params.deliveryIdHeader?.trim() ||
    parsed.deliveryId?.trim() ||
    `${eventType}:${paymentId ?? orderId ?? fallbackHash}`;

  // Check / insert webhook_deliveries for idempotency
  const { data: existingDelivery } = await deps.supabase
    .from('webhook_deliveries')
    .select('id, processing_status')
    .eq('delivery_id', deliveryId)
    .maybeSingle();

  if (existingDelivery) {
    return { received: true, duplicate: true, deliveryId, eventType };
  }

  const { error: insertDeliveryError } = await deps.supabase.from('webhook_deliveries').insert({
    delivery_id: deliveryId,
    order_id: orderId,
    event_type: eventType,
    signature_valid: true,
    processing_status: 'received',
    payload: parsed as unknown as Database['public']['Tables']['webhook_deliveries']['Insert']['payload'],
  });

  if (insertDeliveryError) {
    if (insertDeliveryError.code === '23505') {
      return { received: true, duplicate: true, deliveryId, eventType };
    }
    throw new Error(insertDeliveryError.message);
  }

  const markDeliveryStatus = async (
    processingStatus: 'processed' | 'ignored' | 'failed',
    errorMessage: string | null = null,
  ) => {
    await deps.supabase
      .from('webhook_deliveries')
      .update({
        processing_status: processingStatus,
        error_message: errorMessage,
        processed_at: new Date().toISOString(),
      })
      .eq('delivery_id', deliveryId);
  };

  if (!orderId || !paymentId) {
    await markDeliveryStatus('ignored', 'Missing orderId or paymentId in webhook payload.');
    return { received: true, duplicate: false, ignored: true, deliveryId, eventType };
  }

  const { data: donation, error: donationError } = await deps.supabase
    .from('donations')
    .select('*')
    .eq('order_id', orderId)
    .maybeSingle();

  if (donationError) {
    await markDeliveryStatus('failed', donationError.message);
    throw new Error(donationError.message);
  }

  if (!donation) {
    await markDeliveryStatus('ignored', `No matching donation found for order ${orderId}.`);
    return { received: true, duplicate: false, ignored: true, deliveryId, eventType };
  }

  // Verify amountPaise and currency strictly
  const payloadAmountPaise = Number(parsed.amountPaise);
  const payloadCurrency = (parsed.currency ?? 'INR').toUpperCase();
  if (
    !Number.isFinite(payloadAmountPaise) ||
    payloadAmountPaise !== donation.amount_paise ||
    payloadCurrency !== donation.currency
  ) {
    await markDeliveryStatus('failed', 'Webhook amountPaise or currency mismatch.');
    throw new ValidationError('Webhook payment amount or currency mismatch.');
  }

  // Verify payment_id matches if already recorded
  if (donation.payment_id && donation.payment_id !== paymentId) {
    await markDeliveryStatus('failed', 'Webhook paymentId does not match recorded session.');
    throw new ValidationError('Webhook paymentId mismatch.');
  }

  const mapped = mapYoupiStatusToDonationState(eventType, parsed.settlementState);

  // Record transaction history (idempotent on gateway_event_id)
  const { error: txError } = await deps.supabase.from('payment_transactions').insert({
    donation_id: donation.id,
    gateway_payment_id: paymentId,
    gateway_order_id: orderId,
    gateway_event_id: deliveryId,
    event_type: eventType,
    amount_paise: payloadAmountPaise,
    currency: payloadCurrency,
    payment_status: mapped.paymentStatus,
    settlement_status: mapped.settlementStatus,
    utr,
  });

  if (txError && txError.code !== '23505') {
    await markDeliveryStatus('failed', txError.message);
    throw new Error(txError.message);
  }

  // Never downgrade an already reconciled PAID donation
  if (donation.is_verified && donation.payment_status === 'PAID') {
    await markDeliveryStatus('processed');
    return {
      received: true,
      duplicate: false,
      deliveryId,
      eventType,
      status: donation.payment_status,
    };
  }

  const nowIso = new Date().toISOString();
  const updatePayload: Database['public']['Tables']['donations']['Update'] = {
    payment_id: paymentId,
    payment_method: parsed.method ?? donation.payment_method ?? 'UPI',
    utr: utr ?? donation.utr,
    payment_status: mapped.paymentStatus,
    settlement_status: mapped.settlementStatus,
    is_verified: mapped.isVerified,
  };

  if (mapped.paymentStatus === 'PAID') {
    const paidAt = parsed.completedAt ?? nowIso;
    updatePayload.paid_at = donation.paid_at ?? paidAt;
    updatePayload.verified_at = donation.verified_at ?? nowIso;
    updatePayload.failure_reason = null;
  } else if (mapped.paymentStatus === 'FAILED') {
    updatePayload.failure_reason =
      parsed.reason ?? parsed.error ?? 'Payment failed at UPI gateway.';
  } else if (mapped.paymentStatus === 'EXPIRED') {
    updatePayload.failure_reason = 'Payment session expired before completion.';
  }

  const { error: updateError } = await deps.supabase
    .from('donations')
    .update(updatePayload)
    .eq('id', donation.id)
    .eq('is_verified', false);

  if (updateError) {
    await markDeliveryStatus('failed', updateError.message);
    throw new Error(updateError.message);
  }

  await markDeliveryStatus('processed');
  return {
    received: true,
    duplicate: false,
    deliveryId,
    eventType,
    status: mapped.paymentStatus,
  };
}

export async function handleGetDonationStatus(
  deps: { supabase: SupabaseClient<Database>; youpi?: YoupiClient },
  params: { orderId?: string | null; receiptNumber?: string | null },
): Promise<DonationStatusPayload | null> {
  const orderId = params.orderId?.trim() ?? '';
  const receiptNumber = params.receiptNumber?.trim() ?? '';

  if (!orderId && !receiptNumber) {
    throw new ValidationError('orderId or receiptNumber query parameter is required.');
  }

  let query = deps.supabase.from('donations').select('*');
  if (orderId) {
    query = query.eq('order_id', orderId);
  }
  if (receiptNumber) {
    query = query.eq('receipt_number', receiptNumber);
  }

  const { data: row, error } = await query.maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  if (!row) {
    return null;
  }

  // If still non-terminal and we have a YouPI payment_id + client, optionally sync status from YOUPI PG
  if (
    deps.youpi &&
    row.payment_id &&
    !row.is_verified &&
    (row.payment_status === 'PENDING' || row.payment_status === 'OBSERVED')
  ) {
    try {
      const live = await deps.youpi.fetchPayment(row.payment_id);
      const liveAmountPaise = Number(live.amountPaise);
      if (
        live.orderId === row.order_id &&
        live.currency === row.currency &&
        Number.isFinite(liveAmountPaise) &&
        liveAmountPaise === row.amount_paise
      ) {
        const mapped = mapYoupiStatusToDonationState(live.status, live.settlementState);
        if (
          mapped.paymentStatus !== row.payment_status ||
          mapped.settlementStatus !== row.settlement_status
        ) {
          const nowIso = new Date().toISOString();
          const { data: synced } = await deps.supabase
            .from('donations')
            .update({
              payment_status: mapped.paymentStatus,
              settlement_status: mapped.settlementStatus,
              is_verified: mapped.isVerified,
              payment_method: live.method ?? row.payment_method,
              utr: live.utr ?? row.utr,
              paid_at: mapped.isVerified ? (live.completedAt ?? nowIso) : row.paid_at,
              verified_at: mapped.isVerified ? (row.verified_at ?? nowIso) : row.verified_at,
              failure_reason:
                mapped.paymentStatus === 'EXPIRED'
                  ? 'Payment session expired before completion.'
                  : mapped.paymentStatus === 'FAILED'
                    ? 'Payment failed at UPI gateway.'
                    : row.failure_reason,
            })
            .eq('id', row.id)
            .eq('is_verified', false)
            .select('*')
            .maybeSingle();

          if (synced) {
            return toStatusPayload(synced);
          }
        }
      }
    } catch {
      // Fall back to database state if gateway polling is temporarily unavailable
    }
  }

  return toStatusPayload(row);
}
