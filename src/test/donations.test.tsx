import { createHmac } from 'node:crypto';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';
import {
  handleCreateOrder,
  handleGetReceipt,
  handleVerifyPayment,
  handleWebhook,
  type DonationServiceDeps,
} from '../../api/_lib/donationService';
import { assertTestModeKey, type RazorpayClient } from '../../api/_lib/razorpay';
import { buildDonationReceiptHtml } from '../utils/receiptGenerator';
import Donate from '../pages/Donate';
import AdminDonations from '../pages/admin/AdminDonations';
import { buildDonationsCsv } from '../services/donationService';

const TEST_KEY_ID = 'rzp_test_1234567890';
const TEST_KEY_SECRET = 'test_secret_abcdef';
const TEST_WEBHOOK_SECRET = 'whsec_test_123456';

function signPayment(orderId: string, paymentId: string, secret = TEST_KEY_SECRET): string {
  return createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
}

function signWebhook(rawBody: string, secret = TEST_WEBHOOK_SECRET): string {
  return createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
}

interface InMemoryStore {
  donations: Array<Database['public']['Tables']['donations']['Row']>;
  webhookEvents: Array<Database['public']['Tables']['webhook_events']['Row']>;
}

function createInMemorySupabase(store: InMemoryStore): SupabaseClient<Database> {
  function applyFilters<T extends Record<string, unknown>>(
    rows: T[],
    filters: Array<{ col: string; val: unknown }>,
  ): T[] {
    return rows.filter((row) => filters.every((f) => row[f.col] === f.val));
  }

  function makeTableBuilder(table: 'donations' | 'webhook_events') {
    const filters: Array<{ col: string; val: unknown }> = [];
    let pendingInsert: Record<string, unknown> | null = null;
    let pendingUpdate: Record<string, unknown> | null = null;

    const executeSelect = () => {
      const list = (table === 'donations' ? store.donations : store.webhookEvents) as unknown as Array<
        Record<string, unknown>
      >;
      return applyFilters(list, filters);
    };

    const builder = {
      select(_cols?: string) {
        return builder;
      },
      insert(payload: Record<string, unknown>) {
        pendingInsert = payload;
        return builder;
      },
      update(payload: Record<string, unknown>) {
        pendingUpdate = payload;
        return builder;
      },
      eq(col: string, val: unknown) {
        filters.push({ col, val });
        return builder;
      },
      async maybeSingle() {
        const res = await builder.execute();
        return { data: res.data[0] ?? null, error: res.error };
      },
      async single() {
        const res = await builder.execute();
        if (res.error) return { data: null, error: res.error };
        if (!res.data[0]) return { data: null, error: { message: 'Row not found' } };
        return { data: res.data[0], error: null };
      },
      async execute() {
        if (pendingInsert) {
          if (table === 'donations') {
            const now = new Date().toISOString();
            const amountPaise = Number(pendingInsert.amount_paise);
            const row: Database['public']['Tables']['donations']['Row'] = {
              id: `don_${store.donations.length + 1}`,
              receipt_number: String(pendingInsert.receipt_number),
              donor_name: String(pendingInsert.donor_name),
              donor_phone: String(pendingInsert.donor_phone),
              donor_email: (pendingInsert.donor_email as string | null) ?? null,
              amount_paise: amountPaise,
              amount_inr: amountPaise / 100,
              currency: 'INR',
              purpose: String(pendingInsert.purpose),
              notes: (pendingInsert.notes as string | null) ?? null,
              razorpay_order_id: String(pendingInsert.razorpay_order_id),
              razorpay_payment_id: (pendingInsert.razorpay_payment_id as string | null) ?? null,
              razorpay_signature: (pendingInsert.razorpay_signature as string | null) ?? null,
              payment_status: String(pendingInsert.payment_status ?? 'created'),
              payment_method: (pendingInsert.payment_method as string | null) ?? null,
              failure_reason: (pendingInsert.failure_reason as string | null) ?? null,
              is_verified: Boolean(pendingInsert.is_verified ?? false),
              verified_at: (pendingInsert.verified_at as string | null) ?? null,
              created_at: now,
              updated_at: now,
            };
            store.donations.push(row);
            return { data: [row], error: null };
          }

          const exists = store.webhookEvents.some(
            (evt) => evt.event_id === String(pendingInsert?.event_id),
          );
          if (exists) {
            return { data: [], error: { code: '23505', message: 'duplicate key value' } };
          }
          const now = new Date().toISOString();
          const row: Database['public']['Tables']['webhook_events']['Row'] = {
            id: `evt_${store.webhookEvents.length + 1}`,
            event_id: String(pendingInsert.event_id),
            event_type: String(pendingInsert.event_type),
            razorpay_order_id: (pendingInsert.razorpay_order_id as string | null) ?? null,
            razorpay_payment_id: (pendingInsert.razorpay_payment_id as string | null) ?? null,
            signature_valid: Boolean(pendingInsert.signature_valid),
            processing_status: String(pendingInsert.processing_status ?? 'received'),
            payload: (pendingInsert.payload ?? {}) as Database['public']['Tables']['webhook_events']['Row']['payload'],
            error_message: (pendingInsert.error_message as string | null) ?? null,
            received_at: now,
            processed_at: (pendingInsert.processed_at as string | null) ?? null,
          };
          store.webhookEvents.push(row);
          return { data: [row], error: null };
        }

        if (pendingUpdate) {
          const matched = executeSelect();
          for (const row of matched) {
            Object.assign(row, pendingUpdate, { updated_at: new Date().toISOString() });
          }
          return { data: matched, error: null };
        }

        return { data: executeSelect(), error: null };
      },
      then(onFulfilled: (value: { data: unknown; error: unknown }) => unknown) {
        return builder.execute().then(onFulfilled);
      },
    };

    return builder;
  }

  return {
    from(table: 'donations' | 'webhook_events') {
      return makeTableBuilder(table);
    },
  } as unknown as SupabaseClient<Database>;
}

function createMockRazorpay(
  paymentOverrides: Partial<{
    status: string;
    amount: number;
    currency: string;
    order_id: string;
    method: string;
    error_description: string;
  }> = {},
): RazorpayClient {
  let orderCounter = 1;
  return {
    keyId: TEST_KEY_ID,
    keySecret: TEST_KEY_SECRET,
    webhookSecret: TEST_WEBHOOK_SECRET,
    async createOrder(input) {
      return {
        id: `order_test_${orderCounter++}`,
        amount: input.amount,
        currency: input.currency,
        receipt: input.receipt,
        status: 'created',
      };
    },
    async fetchPayment(paymentId) {
      return {
        id: paymentId,
        order_id: paymentOverrides.order_id ?? 'order_test_1',
        amount: paymentOverrides.amount ?? 50100,
        currency: paymentOverrides.currency ?? 'INR',
        status: paymentOverrides.status ?? 'captured',
        method: paymentOverrides.method ?? 'upi',
        error_description: paymentOverrides.error_description ?? null,
      };
    },
  };
}

vi.mock('../context/AdminAuthContext', () => ({
  useAdminAuth: () => ({
    user: { email: 'adityasankhi20@gmail.com' },
    profile: { full_name: 'Aditya Sankhi', email: 'adityasankhi20@gmail.com', role: 'Super Admin' },
    signOut: vi.fn(),
  }),
}));

vi.mock('../lib/supabase', () => ({
  getSupabaseClient: () => ({
    rpc: vi.fn().mockResolvedValue({
      data: {
        total_collected_inr: 1502,
        verified_transactions_count: 2,
        verified_donors_count: 2,
        by_purpose: [
          { purpose: 'Education & School Support', total_inr: 1001, count: 1 },
          { purpose: 'General Village Development', total_inr: 501, count: 1 },
        ],
        recent_verified: [
          {
            donor_first_name: 'Ramesh',
            amount_inr: 1001,
            purpose: 'Education & School Support',
            verified_at: '2026-11-27T04:00:00.000Z',
          },
        ],
      },
      error: null,
    }),
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn().mockResolvedValue({ data: [], error: null }),
      })),
    })),
  }),
}));

describe('Razorpay Village Development Donation System', () => {
  let store: InMemoryStore;
  let deps: DonationServiceDeps;

  beforeEach(() => {
    store = { donations: [], webhookEvents: [] };
    deps = {
      supabase: createInMemorySupabase(store),
      razorpay: createMockRazorpay(),
    };
    window.sessionStorage.clear();
  });

  it('1. handles successful payment end-to-end and generates non-80G receipt', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Ramesh Bishnoi',
      donorPhone: '9876543210',
      donorEmail: 'ramesh@example.com',
      amountInr: 501,
      purpose: 'Education & School Support',
    });

    expect(order.orderId).toBe('order_test_1');
    expect(order.amountPaise).toBe(50100);
    expect(order.keyId).toBe(TEST_KEY_ID);
    expect(store.donations[0].is_verified).toBe(false);

    const paymentId = 'pay_test_success_1';
    const signature = signPayment(order.orderId, paymentId);
    const receipt = await handleVerifyPayment(deps, {
      razorpay_order_id: order.orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });

    expect(receipt.verified).toBe(true);
    expect(receipt.paymentStatus).toBe('captured');
    expect(receipt.amountInr).toBe(501);
    expect(store.donations[0].is_verified).toBe(true);

    const html = buildDonationReceiptHtml(receipt);
    expect(html).toContain('Bhalu Ratangarh Village Development Fund');
    expect(html).toContain(receipt.receiptNumber);
    expect(html).toContain('does not claim 80G');
  });

  it('2. records failed payments cleanly without marking them verified', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Sita Devi',
      donorPhone: '9876543211',
      amountInr: 251,
      purpose: 'Water & Sanitation',
    });

    const webhookPayload = JSON.stringify({
      id: 'evt_failed_1',
      event: 'payment.failed',
      payload: {
        payment: {
          entity: {
            id: 'pay_failed_1',
            order_id: order.orderId,
            amount: 25100,
            currency: 'INR',
            status: 'failed',
            method: 'upi',
            error_description: 'UPI collect request expired',
          },
        },
      },
    });

    const res = await handleWebhook(deps, {
      rawBody: webhookPayload,
      signature: signWebhook(webhookPayload),
    });

    expect(res.status).toBe('failed');
    expect(store.donations[0].payment_status).toBe('failed');
    expect(store.donations[0].is_verified).toBe(false);
    expect(store.donations[0].failure_reason).toBe('UPI collect request expired');
  });

  it('3. enforces webhook idempotency and ignores duplicate webhook events', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Mahendra Singh',
      donorPhone: '9876543212',
      amountInr: 1001,
      purpose: 'Temple & Cultural Heritage',
    });

    const webhookPayload = JSON.stringify({
      id: 'evt_captured_dup_1',
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_cap_1',
            order_id: order.orderId,
            amount: 100100,
            currency: 'INR',
            status: 'captured',
            method: 'card',
          },
        },
      },
    });
    const sig = signWebhook(webhookPayload);

    const first = await handleWebhook(deps, { rawBody: webhookPayload, signature: sig });
    const second = await handleWebhook(deps, { rawBody: webhookPayload, signature: sig });

    expect(first.duplicate).toBe(false);
    expect(first.status).toBe('captured');
    expect(second.duplicate).toBe(true);
    expect(store.webhookEvents).toHaveLength(1);
    expect(store.donations).toHaveLength(1);
    expect(store.donations[0].is_verified).toBe(true);
  });

  it('4. rejects invalid payment signatures and invalid webhook signatures', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Karan Rathore',
      donorPhone: '9876543213',
      amountInr: 501,
      purpose: 'General Village Development',
    });

    await expect(
      handleVerifyPayment(deps, {
        razorpay_order_id: order.orderId,
        razorpay_payment_id: 'pay_tampered_1',
        razorpay_signature: 'invalid_signature_hex',
      }),
    ).rejects.toThrow('Invalid Razorpay payment signature');

    expect(store.donations[0].is_verified).toBe(false);

    const rawWebhook = JSON.stringify({ id: 'evt_bad_sig', event: 'payment.captured' });
    await expect(
      handleWebhook(deps, {
        rawBody: rawWebhook,
        signature: 'wrong_webhook_sig',
      }),
    ).rejects.toThrow('Invalid Razorpay webhook signature');
  });

  it('5. recovers pending checkout after browser refresh via sessionStorage and receipt lookup', async () => {
    window.sessionStorage.setItem(
      'bhalu_pending_donation_order',
      JSON.stringify({
        orderId: 'order_refresh_1',
        receiptNumber: 'BRG-20261127-ABC123',
        amountInr: 501,
        purpose: 'General Village Development',
        donorName: 'Ramesh',
        createdAt: '2026-11-27T05:00:00.000Z',
      }),
    );

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          verified: true,
          receiptNumber: 'BRG-20261127-ABC123',
          donorName: 'Ramesh',
          amountInr: 501,
          currency: 'INR',
          purpose: 'General Village Development',
          razorpayOrderId: 'order_refresh_1',
          razorpayPaymentId: 'pay_refresh_1',
          paymentStatus: 'captured',
          paymentMethod: 'upi',
          verifiedAt: '2026-11-27T05:01:00.000Z',
          createdAt: '2026-11-27T05:00:00.000Z',
          failureReason: null,
          nonTaxDeductibleNotice: 'Voluntary village development contribution.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter>
        <Donate />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Thank You, Ramesh!/i)).toBeInTheDocument();
    });
    expect(screen.getByText('BRG-20261127-ABC123')).toBeInTheDocument();
    expect(window.sessionStorage.getItem('bhalu_pending_donation_order')).toBeNull();
    fetchSpy.mockRestore();
  });

  it('6. enforces database consistency, amount checks, and TEST MODE key guard', async () => {
    expect(() => assertTestModeKey('rzp_live_blocked', 'false')).toThrow(
      /TEST MODE is enforced/i,
    );
    expect(() => assertTestModeKey(TEST_KEY_ID, 'false')).not.toThrow();

    // Mismatched amount from Razorpay API must be rejected
    deps.razorpay = createMockRazorpay({ amount: 100 });
    const order = await handleCreateOrder(deps, {
      donorName: 'Dinesh',
      donorPhone: '9876543214',
      amountInr: 501,
      purpose: 'Roads & Public Infrastructure',
    });

    await expect(
      handleVerifyPayment(deps, {
        razorpay_order_id: order.orderId,
        razorpay_payment_id: 'pay_mismatch_1',
        razorpay_signature: signPayment(order.orderId, 'pay_mismatch_1'),
      }),
    ).rejects.toThrow('Payment details do not match the donation order');

    expect(store.donations[0].is_verified).toBe(false);

    // Public receipt lookup never leaks donor phone or email
    const publicReceipt = await handleGetReceipt(deps.supabase, { orderId: order.orderId });
    expect(publicReceipt).not.toBeNull();
    expect(publicReceipt).not.toHaveProperty('donorPhone');
    expect(publicReceipt).not.toHaveProperty('donorEmail');
  });

  it('7. renders AdminDonations dashboard & CSV export cleanly for authorized admin', async () => {
    render(
      <MemoryRouter>
        <AdminDonations />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Donation Management')).toBeInTheDocument();
    expect(screen.getByText('Total Collected')).toBeInTheDocument();
    expect(screen.getByText('Verified Donors')).toBeInTheDocument();

    const csv = buildDonationsCsv([
      {
        id: '1',
        receipt_number: 'BRG-20261127-XYZ',
        donor_name: 'Test Donor',
        donor_phone: '+919876543210',
        donor_email: null,
        amount_paise: 50100,
        amount_inr: 501,
        currency: 'INR',
        purpose: 'General Village Development',
        notes: null,
        razorpay_order_id: 'order_1',
        razorpay_payment_id: 'pay_1',
        razorpay_signature: null,
        payment_status: 'captured',
        payment_method: 'upi',
        failure_reason: null,
        is_verified: true,
        verified_at: '2026-11-27T05:00:00.000Z',
        created_at: '2026-11-27T05:00:00.000Z',
        updated_at: '2026-11-27T05:00:00.000Z',
      },
    ]);
    expect(csv).toContain('BRG-20261127-XYZ');
    expect(csv).toContain('Test Donor');
  });
});
