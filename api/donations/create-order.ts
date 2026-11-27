import { handleCreateOrder } from '../_lib/donationService.js';
import { errorResponse, jsonResponse } from '../_lib/http.js';
import { createSupabaseAdminClient } from '../_lib/supabaseAdmin.js';
import { createYoupiClientFromEnv } from '../_lib/youpi.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const result = await handleCreateOrder(
      {
        supabase: createSupabaseAdminClient(),
        youpi: createYoupiClientFromEnv(),
      },
      body,
    );
    return jsonResponse(result, 201);
  } catch (err) {
    return errorResponse(err);
  }
}
