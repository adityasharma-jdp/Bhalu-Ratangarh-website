export const SUGGESTED_AMOUNTS_INR = [51, 101, 251, 501, 1001] as const;

export const DONATION_PURPOSES = [
  'General Village Development',
  'Education & School Support',
  'Temple & Cultural Heritage',
  'Water & Sanitation',
  'Roads & Public Infrastructure',
  'Health & Community Welfare',
] as const;

export type DonationPurpose = (typeof DONATION_PURPOSES)[number];

export const MIN_DONATION_INR = 1;
export const MAX_DONATION_INR = 500000;

export interface CreateOrderInput {
  donorName: string;
  donorPhone: string;
  donorEmail: string | null;
  amountInr: number;
  amountPaise: number;
  purpose: DonationPurpose;
  notes: string | null;
}

export class ValidationError extends Error {
  readonly statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_REGEX = /^\+?[0-9\s\-()]{8,20}$/;

export function normalizePhone(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (trimmed.startsWith('+')) {
    return `+${digits}`;
  }
  return digits;
}

export function validateCreateOrderInput(body: unknown): CreateOrderInput {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Invalid request payload.');
  }

  const record = body as Record<string, unknown>;

  const donorName = typeof record.donorName === 'string' ? record.donorName.trim() : '';
  if (donorName.length < 2 || donorName.length > 120) {
    throw new ValidationError('Donor name must be between 2 and 120 characters.');
  }

  const rawPhone = typeof record.donorPhone === 'string' ? record.donorPhone.trim() : '';
  if (!PHONE_ALLOWED_REGEX.test(rawPhone)) {
    throw new ValidationError('Please enter a valid mobile number (8 to 15 digits).');
  }
  const normalizedPhone = normalizePhone(rawPhone);
  const phoneDigits = normalizedPhone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    throw new ValidationError('Please enter a valid mobile number (10 to 15 digits).');
  }

  let donorEmail: string | null = null;
  if (typeof record.donorEmail === 'string' && record.donorEmail.trim().length > 0) {
    const email = record.donorEmail.trim().toLowerCase();
    if (email.length > 180 || !EMAIL_REGEX.test(email)) {
      throw new ValidationError('Please enter a valid email address.');
    }
    donorEmail = email;
  }

  const rawAmount = record.amountInr;
  const parsedAmount =
    typeof rawAmount === 'number'
      ? rawAmount
      : typeof rawAmount === 'string'
        ? Number(rawAmount.trim())
        : NaN;

  if (!Number.isFinite(parsedAmount) || parsedAmount < MIN_DONATION_INR || parsedAmount > MAX_DONATION_INR) {
    throw new ValidationError(
      `Donation amount must be between ₹${MIN_DONATION_INR} and ₹${MAX_DONATION_INR.toLocaleString('en-IN')}.`,
    );
  }

  const amountPaise = Math.round(parsedAmount * 100);
  if (amountPaise < 100 || Math.abs(amountPaise / 100 - parsedAmount) > 0.001) {
    throw new ValidationError('Donation amount can have at most 2 decimal places.');
  }

  const purpose = typeof record.purpose === 'string' ? record.purpose.trim() : '';
  if (!DONATION_PURPOSES.includes(purpose as DonationPurpose)) {
    throw new ValidationError('Please select a valid donation purpose.');
  }

  let notes: string | null = null;
  if (typeof record.notes === 'string' && record.notes.trim().length > 0) {
    const trimmedNotes = record.notes.trim();
    if (trimmedNotes.length > 500) {
      throw new ValidationError('Notes must be 500 characters or fewer.');
    }
    notes = trimmedNotes;
  }

  return {
    donorName,
    donorPhone: normalizedPhone,
    donorEmail,
    amountInr: amountPaise / 100,
    amountPaise,
    purpose: purpose as DonationPurpose,
    notes,
  };
}

export function generateReceiptNumber(now = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
  return `BRG-${yyyy}${mm}${dd}-${randomSuffix}`;
}

export function generateOrderId(now = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0');
  return `BRG-ORD-${yyyy}${mm}${dd}-${randomSuffix}`;
}
