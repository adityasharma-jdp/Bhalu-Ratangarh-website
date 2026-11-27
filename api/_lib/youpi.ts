import { createHmac, timingSafeEqual } from 'node:crypto';

export class YoupiConfigError extends Error {
  readonly statusCode = 500;

  constructor(message: string) {
    super(message);
    this.name = 'YoupiConfigError';
  }
}

export type YoupiLifecycleStatus =
  | 'INITIATED'
  | 'ACTIVE'
  | 'QUEUED'
  | 'PROCESSING'
  | 'OBSERVED_SUCCESS'
  | 'MANUAL_REVIEW'
  | 'RECONCILED'
  | 'SUCCESS'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export type DonationPaymentStatus = 'PENDING' | 'OBSERVED' | 'PAID' | 'FAILED' | 'EXPIRED';
export type DonationSettlementStatus =
  | 'NOT_APPLICABLE'
  | 'NOT_RECONCILED'
  | 'MANUAL_REVIEW'
  | 'RECONCILED';

export interface YoupiCreatePaymentRequest {
  orderId: string;
  amount: string;
  currency: 'INR';
  method?: 'UPI' | 'MANUAL_UPI';
  customer?: {
    name?: string;
    email?: string;
    phoneNumber?: string;
  };
  description?: string;
  returnUrl?: string;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
}

export interface YoupiCreatePaymentResponse {
  paymentId: string;
  orderId: string;
  amount: string;
  amountPaise: string | number;
  currency: string;
  status: YoupiLifecycleStatus;
  queuePosition?: number;
  checkoutUrl: string;
}

export interface YoupiPaymentDetailsResponse {
  paymentId: string;
  orderId: string;
  amount: string;
  amountPaise: string | number;
  currency: string;
  status: YoupiLifecycleStatus;
  settlementState?: string;
  method?: string | null;
  utr?: string | null;
  completedAt?: string | null;
  verificationLevel?: number;
  verificationTag?: string;
  metadata?: Record<string, unknown>;
}

export interface YoupiClient {
  readonly apiUrl: string;
  readonly merchantId: string;
  readonly webhookSecret: string;
  createPayment(input: YoupiCreatePaymentRequest): Promise<YoupiCreatePaymentResponse>;
  fetchPayment(paymentId: string): Promise<YoupiPaymentDetailsResponse>;
}

function safeDigestCompare(expectedWithPrefix: string, actualHeader: string): boolean {
  if (!expectedWithPrefix || !actualHeader) return false;
  const normalizedExpected = Buffer.from(expectedWithPrefix.trim().toLowerCase(), 'utf8');
  const normalizedActual = Buffer.from(actualHeader.trim().toLowerCase(), 'utf8');
  if (normalizedExpected.length !== normalizedActual.length) return false;
  return timingSafeEqual(normalizedExpected, normalizedActual);
}

/**
 * Verifies YOUPI PG webhook HMAC-SHA256 signatures over raw request bytes.
 * Supports X-Gateway-Signature (sha256=<hex>) and X-Gateway-Signature-V2 (sha256=<hex> of `${timestamp}.${rawBody}`).
 */
export function verifyYoupiWebhookSignature(params: {
  rawBody: string;
  signature: string;
  signatureV2?: string | null;
  timestamp?: string | null;
  secret: string;
}): boolean {
  if (!params.secret || !params.signature) return false;

  const expectedV1 =
    'sha256=' + createHmac('sha256', params.secret).update(params.rawBody, 'utf8').digest('hex');

  if (!safeDigestCompare(expectedV1, params.signature)) {
    return false;
  }

  // If V2 signature and timestamp are both present, verify V2 as well
  if (params.signatureV2 && params.timestamp) {
    const expectedV2 =
      'sha256=' +
      createHmac('sha256', params.secret)
        .update(`${params.timestamp}.${params.rawBody}`, 'utf8')
        .digest('hex');
    if (!safeDigestCompare(expectedV2, params.signatureV2)) {
      return false;
    }
  }

  return true;
}

export function mapYoupiStatusToDonationState(
  status: string,
  settlementState?: string | null,
): {
  paymentStatus: DonationPaymentStatus;
  settlementStatus: DonationSettlementStatus;
  isVerified: boolean;
} {
  const normalizedStatus = status.trim().toUpperCase();
  const normalizedSettlement = (settlementState ?? '').trim().toUpperCase();

  if (normalizedStatus === 'RECONCILED') {
    if (normalizedSettlement && normalizedSettlement !== 'RECONCILED') {
      return {
        paymentStatus: 'OBSERVED',
        settlementStatus: 'NOT_RECONCILED',
        isVerified: false,
      };
    }
    return {
      paymentStatus: 'PAID',
      settlementStatus: 'RECONCILED',
      isVerified: true,
    };
  }

  if (normalizedStatus === 'OBSERVED_SUCCESS' || normalizedStatus === 'MANUAL_REVIEW') {
    return {
      paymentStatus: 'OBSERVED',
      settlementStatus: normalizedStatus === 'MANUAL_REVIEW' ? 'MANUAL_REVIEW' : 'NOT_RECONCILED',
      isVerified: false,
    };
  }

  if (normalizedStatus === 'SUCCESS') {
    // Per YOUPI PG security rules, SUCCESS without bank reconciliation is not settled
    if (normalizedSettlement === 'RECONCILED') {
      return {
        paymentStatus: 'PAID',
        settlementStatus: 'RECONCILED',
        isVerified: true,
      };
    }
    return {
      paymentStatus: 'OBSERVED',
      settlementStatus: 'NOT_RECONCILED',
      isVerified: false,
    };
  }

  if (normalizedStatus === 'FAILED') {
    return {
      paymentStatus: 'FAILED',
      settlementStatus: 'NOT_APPLICABLE',
      isVerified: false,
    };
  }

  if (normalizedStatus === 'EXPIRED' || normalizedStatus === 'CANCELLED') {
    return {
      paymentStatus: 'EXPIRED',
      settlementStatus: 'NOT_APPLICABLE',
      isVerified: false,
    };
  }

  return {
    paymentStatus: 'PENDING',
    settlementStatus: 'NOT_APPLICABLE',
    isVerified: false,
  };
}

export function resolveSiteOrigin(): string {
  const configured = (process.env.SITE_URL ?? process.env.PUBLIC_APP_URL ?? '').trim();
  if (configured) return configured.replace(/\/+$/, '');
  const vercelUrl = (process.env.VERCEL_URL ?? '').trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  return 'http://localhost:5173';
}

export function createYoupiClientFromEnv(): YoupiClient {
  const apiUrl = (process.env.YOUPI_API_URL ?? '').trim().replace(/\/+$/, '');
  const merchantId = (process.env.YOUPI_MERCHANT_ID ?? '').trim();
  const merchantApiKey = (process.env.YOUPI_MERCHANT_API_KEY ?? '').trim();
  const webhookSecret = (process.env.YOUPI_WEBHOOK_SECRET ?? '').trim();

  if (!apiUrl || !merchantId || !merchantApiKey) {
    throw new YoupiConfigError(
      'YOUPI PG server credentials (YOUPI_API_URL, YOUPI_MERCHANT_ID, YOUPI_MERCHANT_API_KEY) are not configured.',
    );
  }

  return {
    apiUrl,
    merchantId,
    webhookSecret,
    async createPayment(input) {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Merchant-Id': merchantId,
        'X-Merchant-Key': merchantApiKey,
      };
      if (input.idempotencyKey) {
        headers['Idempotency-Key'] = input.idempotencyKey;
      }

      const response = await fetch(`${apiUrl}/api/v1/payments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderId: input.orderId,
          amount: input.amount,
          currency: input.currency,
          method: input.method ?? 'UPI',
          customer: input.customer,
          description: input.description,
          returnUrl: input.returnUrl,
          metadata: input.metadata,
        }),
      });

      const data = (await response.json()) as Partial<YoupiCreatePaymentResponse> & {
        error?: string;
        message?: string;
      };

      if (!response.ok || !data.paymentId || !data.checkoutUrl) {
        throw new Error(data.message ?? data.error ?? 'Failed to create YOUPI PG payment session.');
      }

      return data as YoupiCreatePaymentResponse;
    },
    async fetchPayment(paymentId) {
      const response = await fetch(`${apiUrl}/api/v1/payments/${encodeURIComponent(paymentId)}`, {
        method: 'GET',
        headers: {
          'X-Merchant-Id': merchantId,
          'X-Merchant-Key': merchantApiKey,
        },
      });

      const data = (await response.json()) as Partial<YoupiPaymentDetailsResponse> & {
        error?: string;
        message?: string;
      };

      if (!response.ok || !data.paymentId) {
        throw new Error(data.message ?? data.error ?? 'Failed to fetch payment status from YOUPI PG.');
      }

      return data as YoupiPaymentDetailsResponse;
    },
  };
}
