import { handleGetReceipt } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const orderId = url.searchParams.get('orderId');
    const receiptNumber = url.searchParams.get('receiptNumber');

    const receipt = await handleGetReceipt(createSupabaseAdminClient(), {
      orderId,
      receiptNumber,
    });

    if (!receipt) {
      return jsonResponse({ error: 'Donation record not found.' }, 404);
    }

    return jsonResponse(receipt, 200);
  } catch (err) {
    return errorResponse(err);
  }
}
