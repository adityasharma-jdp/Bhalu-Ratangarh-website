import { handleCreateOrder } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createRazorpayClientFromEnv } from '../_lib/razorpay.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const result = await handleCreateOrder(
      {
        supabase: createSupabaseAdminClient(),
        razorpay: createRazorpayClientFromEnv(),
      },
      body,
    );
    return jsonResponse(result, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
