import { handleYoupiWebhook } from './_lib/donationService.js';
import { errorResponse, jsonResponse } from './_lib/http.js';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin.js';
import { createYoupiClientFromEnv } from './_lib/youpi.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-gateway-signature') ?? '';
    const signatureV2 = request.headers.get('x-gateway-signature-v2');
    const timestamp = request.headers.get('x-gateway-timestamp');
    const deliveryIdHeader = request.headers.get('x-gateway-delivery-id');
    const eventHeader = request.headers.get('x-gateway-event');

    const result = await handleYoupiWebhook(
      {
        supabase: createSupabaseAdminClient(),
        youpi: createYoupiClientFromEnv(),
      },
      {
        rawBody,
        signature,
        signatureV2,
        timestamp,
        deliveryIdHeader,
        eventHeader,
      },
    );

    return jsonResponse(result, 200);
  } catch (err) {
    return errorResponse(err);
  }
}
