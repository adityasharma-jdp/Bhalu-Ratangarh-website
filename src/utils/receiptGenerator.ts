export interface PrintableDonationReceipt {
  receiptNumber: string;
  donationId?: string;
  donorName: string;
  amountInr: number;
  currency: string;
  purpose: string;
  orderId: string;
  paymentId: string | null;
  utr?: string | null;
  paidAt?: string | null;
  verifiedAt: string | null;
  createdAt: string;
  paymentMethod?: string | null;
  nonTaxDeductibleNotice?: string;
}

export const DEFAULT_NON_80G_NOTICE =
  'Voluntary village development contribution. This receipt is an acknowledgement of payment only and does not claim 80G or any tax-exemption benefit.';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatReceiptDate(isoString: string | null | undefined): string {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}

export function buildDonationReceiptHtml(receipt: PrintableDonationReceipt): string {
  const notice = receipt.nonTaxDeductibleNotice || DEFAULT_NON_80G_NOTICE;
  const paymentDate = formatReceiptDate(receipt.paidAt ?? receipt.verifiedAt ?? receipt.createdAt);
  const paymentReference = receipt.paymentId ?? receipt.orderId;
  const utrDisplay = receipt.utr?.trim() ? receipt.utr.trim() : 'Available in bank reconciliation';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Donation Receipt - ${escapeHtml(receipt.receiptNumber)}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; background: #fbf7ef; color: #3a1813; margin: 0; padding: 32px 16px; }
    .card { max-width: 680px; margin: 0 auto; background: #fffdf8; border: 2px solid #c99a3b; border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(84, 24, 24, 0.08); }
    .header { text-align: center; border-bottom: 1px solid #e6d6b8; padding-bottom: 20px; margin-bottom: 24px; }
    .kicker { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #8c5f18; font-weight: bold; }
    h1 { margin: 8px 0 4px; font-size: 26px; color: #6e1d1d; }
    .subtitle { margin: 0; color: #6e4e3a; font-size: 14px; }
    .badge { display: inline-block; margin-top: 10px; padding: 4px 12px; border-radius: 999px; background: #dcfce7; color: #166534; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; font-weight: 700; }
    .amount-box { background: #f8eedc; border: 1px solid #dec187; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 24px; }
    .amount-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #7b4e14; }
    .amount-value { font-size: 30px; font-weight: bold; color: #6e1d1d; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-family: system-ui, -apple-system, sans-serif; font-size: 14px; }
    td { padding: 10px 8px; border-bottom: 1px solid #efe4cf; vertical-align: top; }
    td.label { color: #6e4e3a; width: 42%; font-weight: 600; }
    td.value { color: #2b130f; font-weight: 500; word-break: break-all; }
    .notice { margin-top: 24px; padding: 14px; background: #fff7e8; border-left: 4px solid #c99a3b; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; line-height: 1.5; color: #5b3b1e; }
    .footer { margin-top: 20px; text-align: center; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; color: #7a604b; }
    @media print { body { background: #fff; padding: 0; } .card { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="kicker">Bhalu Ratangarh Village Development Fund</div>
      <h1>Official Contribution Receipt</h1>
      <p class="subtitle">Bhalu Ratangarh, Jodhpur District, Rajasthan</p>
      <div class="badge">Verified &amp; Reconciled Payment</div>
    </div>
    <div class="amount-box">
      <div class="amount-label">Verified Contribution Received</div>
      <div class="amount-value">${escapeHtml(formatInr(receipt.amountInr))}</div>
    </div>
    <table>
      <tr><td class="label">Receipt Number</td><td class="value">${escapeHtml(receipt.receiptNumber)}</td></tr>
      <tr><td class="label">Donor Name</td><td class="value">${escapeHtml(receipt.donorName)}</td></tr>
      <tr><td class="label">Donation Purpose</td><td class="value">${escapeHtml(receipt.purpose)}</td></tr>
      <tr><td class="label">Payment Date</td><td class="value">${escapeHtml(paymentDate)}</td></tr>
      <tr><td class="label">Order ID</td><td class="value">${escapeHtml(receipt.orderId)}</td></tr>
      <tr><td class="label">Payment Reference</td><td class="value">${escapeHtml(paymentReference)}</td></tr>
      <tr><td class="label">Bank UTR</td><td class="value">${escapeHtml(utrDisplay)}</td></tr>
      <tr><td class="label">Payment Method</td><td class="value">${escapeHtml(receipt.paymentMethod ?? 'UPI (YOUPI PG)')}</td></tr>
      <tr><td class="label">Verification Status</td><td class="value">Verified &amp; Reconciled</td></tr>
    </table>
    <div class="notice">
      <strong>Important Notice:</strong> ${escapeHtml(notice)}
    </div>
    <div class="footer">
      Generated electronically by Bhalu Ratangarh Village Portal &bull; Thank you for supporting our community.
    </div>
  </div>
</body>
</html>`;
}

export function downloadDonationReceipt(receipt: PrintableDonationReceipt): void {
  const html = buildDonationReceiptHtml(receipt);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${receipt.receiptNumber}-receipt.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
