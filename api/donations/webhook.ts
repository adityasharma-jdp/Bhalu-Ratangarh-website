import { handleWebhook } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createRazorpayClientFromEnv } from '../_lib/razorpay.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') ?? '';
    const eventIdHeader = request.headers.get('x-razorpay-event-id');

    const result = await handleWebhook(
      {
        supabase: createSupabaseAdminClient(),
        razorpay: createRazorpayClientFromEnv(),
      },
      {
        rawBody,
        signature,
        eventIdHeader,
      },
    );

    return jsonResponse(result, 200);
  } catch (err) {
    return errorResponse(err);
  }
}
