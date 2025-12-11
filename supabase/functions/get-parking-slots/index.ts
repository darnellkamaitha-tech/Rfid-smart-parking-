import { corsHeaders } from "@shared/cors.ts";
import { getSupabaseClient } from "@shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders, status: 200 });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = getSupabaseClient(authHeader || undefined);

    const url = new URL(req.url);
    const floor = url.searchParams.get('floor');
    const zone = url.searchParams.get('zone');
    const status = url.searchParams.get('status');

    let query = supabase.from('parking_slots').select('*');

    if (floor) {
      query = query.eq('floor', parseInt(floor));
    }
    if (zone) {
      query = query.eq('zone', zone);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('slot_number');

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    return new Response(
      JSON.stringify({ slots: data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
