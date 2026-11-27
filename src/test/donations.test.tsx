import { createHmac } from 'node:crypto';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';
import {
  handleCreateOrder,
  handleGetDonationStatus,
  handleYoupiWebhook,
  type DonationServiceDeps,
} from '../../api/_lib/donationService';
import type { YoupiClient } from '../../api/_lib/youpi';
import { buildDonationReceiptHtml } from '../utils/receiptGenerator';
import Donate from '../pages/Donate';
import DonateStatus from '../pages/DonateStatus';
import AdminDonations from '../pages/admin/AdminDonations';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { buildDonationsCsv } from '../services/donationService';

const TEST_MERCHANT_ID = '00000000-0000-0000-0000-000000000001';
const TEST_WEBHOOK_SECRET = 'youpi_whsec_test_123456';

function signWebhookV1(rawBody: string, secret = TEST_WEBHOOK_SECRET): string {
  return 'sha256=' + createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
}

function signWebhookV2(rawBody: string, timestamp: string, secret = TEST_WEBHOOK_SECRET): string {
  return (
    'sha256=' +
    createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex')
  );
}

interface InMemoryStore {
  donations: Array<Database['public']['Tables']['donations']['Row']>;
  paymentTransactions: Array<Database['public']['Tables']['payment_transactions']['Row']>;
  webhookDeliveries: Array<Database['public']['Tables']['webhook_deliveries']['Row']>;
}

function createInMemorySupabase(store: InMemoryStore): SupabaseClient<Database> {
  function applyFilters<T extends Record<string, unknown>>(
    rows: T[],
    filters: Array<{ col: string; val: unknown }>,
  ): T[] {
    return rows.filter((row) => filters.every((f) => row[f.col] === f.val));
  }

  function makeTableBuilder(
    table: 'donations' | 'payment_transactions' | 'webhook_deliveries',
  ) {
    const filters: Array<{ col: string; val: unknown }> = [];
    let pendingInsert: Record<string, unknown> | null = null;
    let pendingUpdate: Record<string, unknown> | null = null;

    const getList = () => {
      if (table === 'donations') return store.donations;
      if (table === 'payment_transactions') return store.paymentTransactions;
      return store.webhookDeliveries;
    };

    const executeSelect = () => {
      return applyFilters(
        getList() as unknown as Array<Record<string, unknown>>,
        filters,
      );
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
          const now = new Date().toISOString();
          if (table === 'donations') {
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
              order_id: String(pendingInsert.order_id),
              payment_id: (pendingInsert.payment_id as string | null) ?? null,
              payment_method: (pendingInsert.payment_method as string | null) ?? null,
              payment_status: String(pendingInsert.payment_status ?? 'PENDING'),
              settlement_status: String(pendingInsert.settlement_status ?? 'NOT_APPLICABLE'),
              utr: (pendingInsert.utr as string | null) ?? null,
              gateway: String(pendingInsert.gateway ?? 'YOUPI_PG'),
              checkout_url: (pendingInsert.checkout_url as string | null) ?? null,
              failure_reason: (pendingInsert.failure_reason as string | null) ?? null,
              is_verified: Boolean(pendingInsert.is_verified ?? false),
              paid_at: (pendingInsert.paid_at as string | null) ?? null,
              verified_at: (pendingInsert.verified_at as string | null) ?? null,
              created_at: now,
              updated_at: now,
            };
            store.donations.push(row);
            return { data: [row], error: null };
          }

          if (table === 'payment_transactions') {
            const exists = store.paymentTransactions.some(
              (tx) => tx.gateway_event_id === String(pendingInsert?.gateway_event_id),
            );
            if (exists) {
              return { data: [], error: { code: '23505', message: 'duplicate key value' } };
            }
            const row: Database['public']['Tables']['payment_transactions']['Row'] = {
              id: `tx_${store.paymentTransactions.length + 1}`,
              donation_id: String(pendingInsert.donation_id),
              gateway_payment_id: String(pendingInsert.gateway_payment_id),
              gateway_order_id: String(pendingInsert.gateway_order_id),
              gateway_event_id: String(pendingInsert.gateway_event_id),
              event_type: String(pendingInsert.event_type),
              amount_paise: Number(pendingInsert.amount_paise),
              currency: String(pendingInsert.currency ?? 'INR'),
              payment_status: String(pendingInsert.payment_status),
              settlement_status: String(pendingInsert.settlement_status),
              utr: (pendingInsert.utr as string | null) ?? null,
              created_at: now,
            };
            store.paymentTransactions.push(row);
            return { data: [row], error: null };
          }

          const exists = store.webhookDeliveries.some(
            (evt) => evt.delivery_id === String(pendingInsert?.delivery_id),
          );
          if (exists) {
            return { data: [], error: { code: '23505', message: 'duplicate key value' } };
          }
          const deliveryRow: Database['public']['Tables']['webhook_deliveries']['Row'] = {
            id: `wh_${store.webhookDeliveries.length + 1}`,
            delivery_id: String(pendingInsert.delivery_id),
            event_type: String(pendingInsert.event_type),
            order_id: (pendingInsert.order_id as string | null) ?? null,
            signature_valid: Boolean(pendingInsert.signature_valid ?? false),
            processing_status: String(pendingInsert.processing_status ?? 'received'),
            payload: (pendingInsert.payload as Database['public']['Tables']['webhook_deliveries']['Row']['payload']) ?? {},
            error_message: (pendingInsert.error_message as string | null) ?? null,
            received_at: now,
            processed_at: null,
          };
          store.webhookDeliveries.push(deliveryRow);
          return { data: [deliveryRow], error: null };
        }

        if (pendingUpdate) {
          const matches = executeSelect();
          for (const item of matches) {
            Object.assign(item, pendingUpdate, { updated_at: new Date().toISOString() });
          }
          return { data: matches, error: null };
        }

        return { data: executeSelect(), error: null };
      },
      then(
        resolve: (value: { data: unknown[]; error: unknown }) => void,
        reject?: (reason?: unknown) => void,
      ) {
        return builder.execute().then(resolve, reject);
      },
    };

    return builder;
  }

  return {
    from(table: 'donations' | 'payment_transactions' | 'webhook_deliveries') {
      return makeTableBuilder(table);
    },
  } as unknown as SupabaseClient<Database>;
}

function createMockYoupi(overrides?: Partial<{ status: string; settlementState: string; amountPaise: number; utr: string }>): YoupiClient {
  return {
    apiUrl: 'https://pay.test.local',
    merchantId: TEST_MERCHANT_ID,
    webhookSecret: TEST_WEBHOOK_SECRET,
    async createPayment(input) {
      const paise = Math.round(Number(input.amount) * 100);
      const paymentId = `youpi_pay_${Math.random().toString(36).slice(2, 10)}`;
      return {
        paymentId,
        orderId: input.orderId,
        amount: input.amount,
        amountPaise: String(paise),
        currency: 'INR',
        status: 'INITIATED',
        queuePosition: 0,
        checkoutUrl: `https://pay.test.local/checkout/${paymentId}`,
      };
    },
    async fetchPayment(paymentId) {
      return {
        paymentId,
        orderId: 'BRG-ORD-TEST',
        amount: '501.00',
        amountPaise: String(overrides?.amountPaise ?? 50100),
        currency: 'INR',
        status: (overrides?.status ?? 'INITIATED') as 'INITIATED',
        settlementState: overrides?.settlementState ?? 'NOT_APPLICABLE',
        method: 'UPI',
        utr: overrides?.utr ?? null,
      };
    },
  };
}

describe('YOUPI PG Village Development Donation System', () => {
  let store: InMemoryStore;
  let deps: DonationServiceDeps;

  beforeEach(() => {
    store = { donations: [], paymentTransactions: [], webhookDeliveries: [] };
    deps = {
      supabase: createInMemorySupabase(store),
      youpi: createMockYoupi(),
    };
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('1. creates pending donation, unique order ID, and YOUPI checkout URL', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Ramesh Choudhary',
      donorPhone: '9876543210',
      donorEmail: 'ramesh@example.com',
      amountInr: 501,
      purpose: 'Education & School Support',
    });

    expect(order.orderId).toMatch(/^BRG-ORD-/);
    expect(order.checkoutUrl).toContain('https://pay.test.local/checkout/');
    expect(order.amountPaise).toBe(50100);
    expect(store.donations).toHaveLength(1);
    expect(store.donations[0].payment_status).toBe('PENDING');
    expect(store.donations[0].settlement_status).toBe('NOT_APPLICABLE');
    expect(store.donations[0].is_verified).toBe(false);
    expect(store.donations[0].gateway).toBe('YOUPI_PG');
  });

  it('2. rejects invalid donation amount or donor inputs', async () => {
    await expect(
      handleCreateOrder(deps, {
        donorName: 'A',
        donorPhone: '123',
        amountInr: 0,
        purpose: 'General Village Development',
      }),
    ).rejects.toThrow();

    await expect(
      handleCreateOrder(deps, {
        donorName: 'Suresh',
        donorPhone: '9876543210',
        amountInr: 999999,
        purpose: 'General Village Development',
      }),
    ).rejects.toThrow('Donation amount must be between');
  });

  it('3. marks OBSERVED_SUCCESS as OBSERVED (NOT PAID) and RECONCILED as PAID with UTR', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Mahendra Rathore',
      donorPhone: '9829012345',
      amountInr: 1001,
      purpose: 'Water & Sanitation',
    });

    // Step A: Observation event arrives
    const observedBody = JSON.stringify({
      event: 'OBSERVED_SUCCESS',
      deliveryId: 'deliv_obs_1',
      timestamp: 1732700000000,
      paymentId: order.paymentId,
      orderId: order.orderId,
      amount: '1001.00',
      amountPaise: 100100,
      currency: 'INR',
      method: 'UPI',
      utr: '432109876543',
      settlementState: 'NOT_RECONCILED',
    });
    const obsTs = '1732700000000';
    const obsRes = await handleYoupiWebhook(deps, {
      rawBody: observedBody,
      signature: signWebhookV1(observedBody),
      signatureV2: signWebhookV2(observedBody, obsTs),
      timestamp: obsTs,
      deliveryIdHeader: 'deliv_obs_1',
      eventHeader: 'OBSERVED_SUCCESS',
    });

    expect(obsRes.status).toBe('OBSERVED');
    expect(store.donations[0].payment_status).toBe('OBSERVED');
    expect(store.donations[0].settlement_status).toBe('NOT_RECONCILED');
    expect(store.donations[0].is_verified).toBe(false);
    expect(store.donations[0].utr).toBe('432109876543');

    const observedStatus = await handleGetDonationStatus(
      { supabase: deps.supabase },
      { orderId: order.orderId },
    );
    expect(observedStatus?.verified).toBe(false);
    expect(observedStatus?.paymentStatus).toBe('OBSERVED');

    // Step B: Reconciliation event arrives
    const reconciledBody = JSON.stringify({
      event: 'RECONCILED',
      deliveryId: 'deliv_rec_1',
      timestamp: 1732700060000,
      paymentId: order.paymentId,
      orderId: order.orderId,
      amount: '1001.00',
      amountPaise: 100100,
      currency: 'INR',
      method: 'UPI',
      utr: '432109876543',
      completedAt: '2026-11-27T12:00:00.000Z',
      settlementState: 'RECONCILED',
    });
    const recTs = '1732700060000';
    const recRes = await handleYoupiWebhook(deps, {
      rawBody: reconciledBody,
      signature: signWebhookV1(reconciledBody),
      signatureV2: signWebhookV2(reconciledBody, recTs),
      timestamp: recTs,
      deliveryIdHeader: 'deliv_rec_1',
      eventHeader: 'RECONCILED',
    });

    expect(recRes.status).toBe('PAID');
    expect(store.donations[0].payment_status).toBe('PAID');
    expect(store.donations[0].settlement_status).toBe('RECONCILED');
    expect(store.donations[0].is_verified).toBe(true);
    expect(store.donations[0].paid_at).toBe('2026-11-27T12:00:00.000Z');
    expect(store.paymentTransactions).toHaveLength(2);

    // Duplicate delivery must be idempotent
    const dupRes = await handleYoupiWebhook(deps, {
      rawBody: reconciledBody,
      signature: signWebhookV1(reconciledBody),
      signatureV2: signWebhookV2(reconciledBody, recTs),
      timestamp: recTs,
      deliveryIdHeader: 'deliv_rec_1',
      eventHeader: 'RECONCILED',
    });
    expect(dupRes.duplicate).toBe(true);
    expect(store.paymentTransactions).toHaveLength(2);
  });

  it('4. rejects invalid webhook signature, mismatched amount, and handles FAILED/EXPIRED', async () => {
    const order = await handleCreateOrder(deps, {
      donorName: 'Kishan Lal',
      donorPhone: '9876501234',
      amountInr: 251,
      purpose: 'Temple & Cultural Heritage',
    });

    const badSigBody = JSON.stringify({
      event: 'RECONCILED',
      paymentId: order.paymentId,
      orderId: order.orderId,
      amountPaise: 25100,
      currency: 'INR',
      settlementState: 'RECONCILED',
    });

    await expect(
      handleYoupiWebhook(deps, {
        rawBody: badSigBody,
        signature: 'sha256=deadbeef',
        deliveryIdHeader: 'deliv_bad_sig',
      }),
    ).rejects.toThrow('Invalid YOUPI PG webhook signature');

    const mismatchBody = JSON.stringify({
      event: 'RECONCILED',
      paymentId: order.paymentId,
      orderId: order.orderId,
      amountPaise: 100,
      currency: 'INR',
      settlementState: 'RECONCILED',
    });

    await expect(
      handleYoupiWebhook(deps, {
        rawBody: mismatchBody,
        signature: signWebhookV1(mismatchBody),
        deliveryIdHeader: 'deliv_mismatch',
      }),
    ).rejects.toThrow('Webhook payment amount or currency mismatch');

    const unknownOrderBody = JSON.stringify({
      event: 'RECONCILED',
      paymentId: 'pay_unknown',
      orderId: 'BRG-ORD-UNKNOWN',
      amountPaise: 25100,
      currency: 'INR',
      settlementState: 'RECONCILED',
    });
    const ignored = await handleYoupiWebhook(deps, {
      rawBody: unknownOrderBody,
      signature: signWebhookV1(unknownOrderBody),
      deliveryIdHeader: 'deliv_unknown_order',
    });
    expect(ignored.ignored).toBe(true);

    const expiredBody = JSON.stringify({
      event: 'EXPIRED',
      paymentId: order.paymentId,
      orderId: order.orderId,
      amountPaise: 25100,
      currency: 'INR',
      settlementState: 'NOT_APPLICABLE',
    });
    const expRes = await handleYoupiWebhook(deps, {
      rawBody: expiredBody,
      signature: signWebhookV1(expiredBody),
      deliveryIdHeader: 'deliv_expired',
    });
    expect(expRes.status).toBe('EXPIRED');
    expect(store.donations[0].payment_status).toBe('EXPIRED');
    expect(store.donations[0].is_verified).toBe(false);
  });

  it('5. renders Donate page with ₹51/₹101/₹251/₹501/₹1001 presets and DonateStatus states', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          verified: false,
          donationId: 'don_1',
          receiptNumber: 'BRG-20261127-ABC123',
          orderId: 'BRG-ORD-20261127-XYZ',
          paymentId: 'youpi_pay_1',
          donorName: 'Sita Devi',
          amountInr: 501,
          amountPaise: 50100,
          currency: 'INR',
          purpose: 'General Village Development',
          paymentStatus: 'OBSERVED',
          settlementStatus: 'NOT_RECONCILED',
          paymentMethod: 'UPI',
          utr: '555666777888',
          gateway: 'YOUPI_PG',
          checkoutUrl: 'https://pay.test.local/checkout/youpi_pay_1',
          paidAt: null,
          verifiedAt: null,
          createdAt: '2026-11-27T10:00:00.000Z',
          failureReason: null,
          nonTaxDeductibleNotice: 'Voluntary contribution.',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter initialEntries={['/donate']}>
        <Routes>
          <Route path="/donate" element={<Donate />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: '₹51' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '₹101' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '₹251' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '₹501' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '₹1,001' })).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={['/donate/status?orderId=BRG-ORD-20261127-XYZ']}>
        <Routes>
          <Route path="/donate/status" element={<DonateStatus />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Payment Observed — Awaiting Final Reconciliation/i)).toBeInTheDocument();
    });
    expect(screen.getByText('555666777888')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Download Official Receipt/i })).not.toBeInTheDocument();
  });

  it('6. renders receipt HTML with UTR and without 80G claims, and exports CSV', async () => {
    const html = buildDonationReceiptHtml({
      receiptNumber: 'BRG-20261127-TEST01',
      donorName: 'Vikram Singh',
      amountInr: 501,
      currency: 'INR',
      purpose: 'Roads & Public Infrastructure',
      orderId: 'BRG-ORD-1',
      paymentId: 'youpi_pay_1',
      utr: '998877665544',
      paidAt: '2026-11-27T11:00:00.000Z',
      verifiedAt: '2026-11-27T11:00:00.000Z',
      createdAt: '2026-11-27T10:55:00.000Z',
      paymentMethod: 'UPI',
    });

    expect(html).toContain('Bhalu Ratangarh Village Development Fund');
    expect(html).toContain('998877665544');
    expect(html).toContain('BRG-ORD-1');
    expect(html).toContain('does not claim 80G');

    const csv = buildDonationsCsv([
      {
        id: 'don_1',
        receipt_number: 'BRG-20261127-TEST01',
        donor_name: 'Vikram Singh',
        donor_phone: '+919876543210',
        donor_email: null,
        amount_paise: 50100,
        amount_inr: 501,
        currency: 'INR',
        purpose: 'Roads & Public Infrastructure',
        notes: null,
        order_id: 'BRG-ORD-1',
        payment_id: 'youpi_pay_1',
        payment_method: 'UPI',
        payment_status: 'PAID',
        settlement_status: 'RECONCILED',
        utr: '998877665544',
        gateway: 'YOUPI_PG',
        checkout_url: 'https://pay.test.local/checkout/youpi_pay_1',
        failure_reason: null,
        is_verified: true,
        paid_at: '2026-11-27T11:00:00.000Z',
        verified_at: '2026-11-27T11:00:00.000Z',
        created_at: '2026-11-27T10:55:00.000Z',
        updated_at: '2026-11-27T11:00:00.000Z',
      },
    ]);
    expect(csv).toContain('BRG-20261127-TEST01');
    expect(csv).toContain('998877665544');
    expect(csv).toContain('RECONCILED');

    render(
      <MemoryRouter>
        <AdminAuthProvider>
          <AdminDonations />
        </AdminAuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Donation Management')).toBeInTheDocument();
    });
    expect(screen.getByText('Reconciled Total')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export Verified CSV/i })).toBeInTheDocument();
  });

  it('7. supports custom amount selection on Donate page', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/donate']}>
        <Routes>
          <Route path="/donate" element={<Donate />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Custom' }));
    expect(screen.getByPlaceholderText(/Enter custom amount/i)).toBeInTheDocument();
  });
});
