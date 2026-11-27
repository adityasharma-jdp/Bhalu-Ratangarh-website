import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/supabase.js';
import {
  generateReceiptNumber,
  validateCreateOrderInput,
  ValidationError,
} from './donationValidation.js';
import {
  verifyPaymentSignature,
  verifyWebhookSignature,
  type RazorpayClient,
} from './razorpay.js';

export interface DonationServiceDeps {
  supabase: SupabaseClient<Database>;
  razorpay: RazorpayClient;
}

export interface DonationReceiptPayload {
  verified: boolean;
  receiptNumber: string;
  donorName: string;
  amountInr: number;
  currency: string;
  purpose: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  paymentStatus: string;
  paymentMethod: string | null;
  verifiedAt: string | null;
  createdAt: string;
  failureReason: string | null;
  nonTaxDeductibleNotice: string;
}

export const NON_TAX_DEDUCTIBLE_NOTICE =
  'Voluntary village development contribution. This receipt is an acknowledgement of payment only and does not claim 80G or any tax-exemption benefit.';

type DonationRow = Database['public']['Tables']['donations']['Row'];

function toReceiptPayload(row: DonationRow): DonationReceiptPayload {
  return {
    verified: row.is_verified && row.payment_status === 'captured',
    receiptNumber: row.receipt_number,
    donorName: row.donor_name,
    amountInr: Number(row.amount_inr),
    currency: row.currency,
    purpose: row.purpose,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    failureReason: row.failure_reason,
    nonTaxDeductibleNotice: NON_TAX_DEDUCTIBLE_NOTICE,
  };
}

export async function handleCreateOrder(deps: DonationServiceDeps, rawBody: unknown) {
  const input = validateCreateOrderInput(rawBody);
  const receiptNumber = generateReceiptNumber();

  const order = await deps.razorpay.createOrder({
    amount: input.amountPaise,
    currency: 'INR',
    receipt: receiptNumber,
    notes: {
      purpose: input.purpose,
      donor_name: input.donorName,
      receipt_number: receiptNumber,
    },
  });

  if (order.amount !== input.amountPaise || order.currency !== 'INR') {
    throw new Error('Razorpay order amount mismatch.');
  }

  const { data, error } = await deps.supabase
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
      razorpay_order_id: order.id,
      payment_status: 'created',
      is_verified: false,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to persist donation order.');
  }

  return {
    orderId: order.id,
    amountPaise: input.amountPaise,
    amountInr: input.amountInr,
    currency: 'INR' as const,
    keyId: deps.razorpay.keyId,
    receiptNumber,
    purpose: input.purpose,
    donorName: input.donorName,
    donorEmail: input.donorEmail,
    donorPhone: input.donorPhone,
  };
}

export async function handleVerifyPayment(deps: DonationServiceDeps, rawBody: unknown) {
  if (!rawBody || typeof rawBody !== 'object') {
    throw new ValidationError('Invalid payment verification payload.');
  }

  const body = rawBody as Record<string, unknown>;
  const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
  const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
  const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

  if (!orderId || !paymentId || !signature) {
    throw new ValidationError('Missing Razorpay order ID, payment ID, or signature.');
  }

  const { data: existing, error: fetchError } = await deps.supabase
    .from('donations')
    .select('*')
    .eq('razorpay_order_id', orderId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message);
  }
  if (!existing) {
    const err = new Error('Donation order not found.');
    (err as Error & { statusCode?: number }).statusCode = 404;
    throw err;
  }

  // Idempotent return if already verified with the same payment ID
  if (
    existing.is_verified &&
    existing.payment_status === 'captured' &&
    existing.razorpay_payment_id === paymentId
  ) {
    return toReceiptPayload(existing);
  }

  const signatureValid = verifyPaymentSignature({
    orderId,
    paymentId,
    signature,
    secret: deps.razorpay.keySecret,
  });

  if (!signatureValid) {
    const err = new ValidationError('Invalid Razorpay payment signature.');
    throw err;
  }

  const payment = await deps.razorpay.fetchPayment(paymentId);

  if (
    payment.order_id !== orderId ||
    payment.currency !== 'INR' ||
    payment.amount !== existing.amount_paise
  ) {
    throw new ValidationError('Payment details do not match the donation order.');
  }

  if (payment.status === 'captured') {
    const nowIso = new Date().toISOString();
    const { data: updated, error: updateError } = await deps.supabase
      .from('donations')
      .update({
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
        payment_status: 'captured',
        payment_method: payment.method ?? existing.payment_method,
        failure_reason: null,
        is_verified: true,
        verified_at: existing.verified_at ?? nowIso,
      })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (updateError || !updated) {
      throw new Error(updateError?.message ?? 'Failed to update verified donation.');
    }

    return toReceiptPayload(updated);
  }

  if (payment.status === 'authorized' || payment.status === 'created') {
    const { data: pendingRow, error: pendingError } = await deps.supabase
      .from('donations')
      .update({
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
        payment_status: 'pending',
        payment_method: payment.method ?? existing.payment_method,
        is_verified: false,
      })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (pendingError || !pendingRow) {
      throw new Error(pendingError?.message ?? 'Failed to record pending payment.');
    }

    return toReceiptPayload(pendingRow);
  }

  const failureReason =
    payment.error_description ?? payment.error_reason ?? `Payment status is ${payment.status}.`;
  const { data: failedRow, error: failedError } = await deps.supabase
    .from('donations')
    .update({
      razorpay_payment_id: paymentId,
      payment_status: 'failed',
      payment_method: payment.method ?? existing.payment_method,
      failure_reason: failureReason,
      is_verified: false,
    })
    .eq('id', existing.id)
    .eq('is_verified', false)
    .select('*')
    .maybeSingle();

  if (failedError) {
    throw new Error(failedError.message);
  }

  return toReceiptPayload(failedRow ?? existing);
}

interface RazorpayWebhookBody {
  id?: string;
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        method?: string;
        error_description?: string;
        error_reason?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
  };
}

export async function handleWebhook(
  deps: DonationServiceDeps,
  params: { rawBody: string; signature: string; eventIdHeader?: string | null },
) {
  if (!deps.razorpay.webhookSecret) {
    throw new Error('RAZORPAY_WEBHOOK_SECRET is not configured.');
  }

  const valid = verifyWebhookSignature({
    rawBody: params.rawBody,
    signature: params.signature,
    secret: deps.razorpay.webhookSecret,
  });

  if (!valid) {
    const err = new Error('Invalid Razorpay webhook signature.');
    (err as Error & { statusCode?: number }).statusCode = 401;
    throw err;
  }

  let parsed: RazorpayWebhookBody;
  try {
    parsed = JSON.parse(params.rawBody) as RazorpayWebhookBody;
  } catch {
    throw new ValidationError('Invalid JSON webhook payload.');
  }

  const eventType = parsed.event ?? 'unknown';
  const paymentEntity = parsed.payload?.payment?.entity;
  const orderEntity = parsed.payload?.order?.entity;
  const orderId = paymentEntity?.order_id ?? orderEntity?.id ?? null;
  const paymentId = paymentEntity?.id ?? null;

  const fallbackHash = createHash('sha256').update(params.rawBody).digest('hex').slice(0, 24);
  const eventId =
    params.eventIdHeader?.trim() ||
    parsed.id?.trim() ||
    `${eventType}:${paymentId ?? orderId ?? fallbackHash}`;

  // Check / insert webhook_events for idempotency
  const { data: existingEvent } = await deps.supabase
    .from('webhook_events')
    .select('id, processing_status')
    .eq('event_id', eventId)
    .maybeSingle();

  if (existingEvent) {
    return { received: true, duplicate: true, eventId, eventType };
  }

  const { error: insertEventError } = await deps.supabase.from('webhook_events').insert({
    event_id: eventId,
    event_type: eventType,
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    signature_valid: true,
    processing_status: 'received',
    payload: parsed as unknown as Database['public']['Tables']['webhook_events']['Insert']['payload'],
  });

  if (insertEventError) {
    // Handle concurrent duplicate delivery (unique_violation 23505)
    if (insertEventError.code === '23505') {
      return { received: true, duplicate: true, eventId, eventType };
    }
    throw new Error(insertEventError.message);
  }

  const markEventStatus = async (
    processingStatus: 'processed' | 'ignored' | 'failed',
    errorMessage: string | null = null,
  ) => {
    await deps.supabase
      .from('webhook_events')
      .update({
        processing_status: processingStatus,
        error_message: errorMessage,
        processed_at: new Date().toISOString(),
      })
      .eq('event_id', eventId);
  };

  if (!orderId) {
    await markEventStatus('ignored', 'No order_id found in webhook payload.');
    return { received: true, duplicate: false, ignored: true, eventId, eventType };
  }

  const { data: donation, error: donationError } = await deps.supabase
    .from('donations')
    .select('*')
    .eq('razorpay_order_id', orderId)
    .maybeSingle();

  if (donationError) {
    await markEventStatus('failed', donationError.message);
    throw new Error(donationError.message);
  }

  if (!donation) {
    await markEventStatus('ignored', `No matching donation found for order ${orderId}.`);
    return { received: true, duplicate: false, ignored: true, eventId, eventType };
  }

  if (eventType === 'payment.captured' || eventType === 'order.paid') {
    const capturedAmount = paymentEntity?.amount ?? orderEntity?.amount;
    const capturedCurrency = paymentEntity?.currency ?? orderEntity?.currency ?? 'INR';

    if (
      typeof capturedAmount === 'number' &&
      (capturedAmount !== donation.amount_paise || capturedCurrency !== 'INR')
    ) {
      await markEventStatus('failed', 'Captured amount or currency mismatch.');
      throw new ValidationError('Webhook payment amount or currency mismatch.');
    }

    const { error: updateError } = await deps.supabase
      .from('donations')
      .update({
        razorpay_payment_id: paymentId ?? donation.razorpay_payment_id,
        payment_status: 'captured',
        payment_method: paymentEntity?.method ?? donation.payment_method,
        failure_reason: null,
        is_verified: true,
        verified_at: donation.verified_at ?? new Date().toISOString(),
      })
      .eq('id', donation.id);

    if (updateError) {
      await markEventStatus('failed', updateError.message);
      throw new Error(updateError.message);
    }

    await markEventStatus('processed');
    return { received: true, duplicate: false, eventId, eventType, status: 'captured' };
  }

  if (eventType === 'payment.failed') {
    if (!donation.is_verified) {
      const reason =
        paymentEntity?.error_description ??
        paymentEntity?.error_reason ??
        'Payment failed at Razorpay.';
      const { error: updateError } = await deps.supabase
        .from('donations')
        .update({
          razorpay_payment_id: paymentId ?? donation.razorpay_payment_id,
          payment_status: 'failed',
          payment_method: paymentEntity?.method ?? donation.payment_method,
          failure_reason: reason,
          is_verified: false,
        })
        .eq('id', donation.id)
        .eq('is_verified', false);

      if (updateError) {
        await markEventStatus('failed', updateError.message);
        throw new Error(updateError.message);
      }
    }

    await markEventStatus('processed');
    return { received: true, duplicate: false, eventId, eventType, status: 'failed' };
  }

  await markEventStatus('ignored');
  return { received: true, duplicate: false, ignored: true, eventId, eventType };
}

export async function handleGetReceipt(
  supabase: SupabaseClient<Database>,
  params: { orderId?: string | null; receiptNumber?: string | null },
): Promise<DonationReceiptPayload | null> {
  const orderId = params.orderId?.trim() ?? '';
  const receiptNumber = params.receiptNumber?.trim() ?? '';

  if (!orderId && !receiptNumber) {
    throw new ValidationError('orderId or receiptNumber query parameter is required.');
  }

  let query = supabase.from('donations').select('*');
  if (orderId) {
    query = query.eq('razorpay_order_id', orderId);
  }
  if (receiptNumber) {
    query = query.eq('receipt_number', receiptNumber);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw new Error(error.message);
  }

  return data ? toReceiptPayload(data) : null;
}
