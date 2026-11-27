import { handleGetDonationStatus } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';
import { createYoupiClientFromEnv, type YoupiClient } from '../_lib/youpi.js';

function tryCreateYoupiClient(): YoupiClient | undefined {
  try {
    return createYoupiClientFromEnv();
  } catch {
    return undefined;
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const orderId = url.searchParams.get('orderId');
    const receiptNumber = url.searchParams.get('receiptNumber');

    const status = await handleGetDonationStatus(
      {
        supabase: createSupabaseAdminClient(),
        youpi: tryCreateYoupiClient(),
      },
      {
        orderId,
        receiptNumber,
      },
    );

    if (!status) {
      return jsonResponse({ error: 'Donation record not found.' }, 404);
    }

    return jsonResponse(status, 200);
  } catch (err) {
    return errorResponse(err);
  }
}
