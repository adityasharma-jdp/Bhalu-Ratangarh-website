import { handleVerifyPayment } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createRazorpayClientFromEnv } from '../_lib/razorpay.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const receipt = await handleVerifyPayment(
      {
        supabase: createSupabaseAdminClient(),
        razorpay: createRazorpayClientFromEnv(),
      },
      body,
    );
    return jsonResponse(receipt, 200);
  } catch (err) {
    return errorResponse(err);
  }
}
