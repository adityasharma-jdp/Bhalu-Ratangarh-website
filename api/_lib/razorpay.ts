import { createHmac, timingSafeEqual } from 'node:crypto';

export class RazorpayConfigError extends Error {
  readonly statusCode = 500;

  constructor(message: string) {
    super(message);
    this.name = 'RazorpayConfigError';
  }
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export interface RazorpayPaymentResponse {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string | null;
  error_description?: string | null;
  error_reason?: string | null;
}

export interface RazorpayClient {
  readonly keyId: string;
  readonly keySecret: string;
  readonly webhookSecret: string;
  createOrder(input: {
    amount: number;
    currency: 'INR';
    receipt: string;
    notes: Record<string, string>;
  }): Promise<RazorpayOrderResponse>;
  fetchPayment(paymentId: string): Promise<RazorpayPaymentResponse>;
}

export function assertTestModeKey(keyId: string, allowLiveEnv = process.env.RAZORPAY_ALLOW_LIVE): void {
  const allowLive = allowLiveEnv === 'true';
  if (!allowLive && !keyId.startsWith('rzp_test_')) {
    throw new RazorpayConfigError(
      'Razorpay TEST MODE is enforced. Configure a test key (rzp_test_...) or explicitly enable live mode after approval.',
    );
  }
}

function safeHexCompare(expectedHex: string, actualHex: string): boolean {
  if (!expectedHex || !actualHex) return false;
  const expected = Buffer.from(expectedHex.trim().toLowerCase(), 'utf8');
  const actual = Buffer.from(actualHex.trim().toLowerCase(), 'utf8');
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function verifyPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}): boolean {
  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = createHmac('sha256', params.secret).update(payload).digest('hex');
  return safeHexCompare(expected, params.signature);
}

export function verifyWebhookSignature(params: {
  rawBody: string;
  signature: string;
  secret: string;
}): boolean {
  if (!params.secret || !params.signature) return false;
  const expected = createHmac('sha256', params.secret).update(params.rawBody, 'utf8').digest('hex');
  return safeHexCompare(expected, params.signature);
}

export function createRazorpayClientFromEnv(): RazorpayClient {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';

  if (!keyId || !keySecret) {
    throw new RazorpayConfigError(
      'Razorpay server credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured.',
    );
  }

  assertTestModeKey(keyId);

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

  return {
    keyId,
    keySecret,
    webhookSecret,
    async createOrder(input) {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: input.amount,
          currency: input.currency,
          receipt: input.receipt,
          payment_capture: 1,
          notes: input.notes,
        }),
      });

      const data = (await response.json()) as RazorpayOrderResponse & {
        error?: { description?: string };
      };

      if (!response.ok || !data.id) {
        throw new Error(data.error?.description ?? 'Failed to create Razorpay order.');
      }

      return data;
    },
    async fetchPayment(paymentId) {
      const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        method: 'GET',
        headers: {
          Authorization: authHeader,
        },
      });

      const data = (await response.json()) as RazorpayPaymentResponse & {
        error?: { description?: string };
      };

      if (!response.ok || !data.id) {
        throw new Error(data.error?.description ?? 'Failed to fetch payment details from Razorpay.');
      }

      return data;
    },
  };
}
