import { corsHeaders } from "@shared/cors.ts";
import { getSupabaseClient, getSupabaseAdmin } from "@shared/supabase.ts";

interface CreateBookingRequest {
  slotId: string;
  vehicleId: string;
  startTime: string;
  endTime: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders, status: 200 });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const supabase = getSupabaseClient(authHeader);
    const supabaseAdmin = getSupabaseAdmin();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const { slotId, vehicleId, startTime, endTime } = await req.json() as CreateBookingRequest;

    if (!slotId || !vehicleId || !startTime || !endTime) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    const { data: slot, error: slotError } = await supabaseAdmin
      .from('parking_slots')
      .select('*')
      .eq('id', slotId)
      .single();

    if (slotError || !slot) {
      return new Response(
        JSON.stringify({ error: 'Parking slot not found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    if (slot.status !== 'available') {
      return new Response(
        JSON.stringify({ error: 'Parking slot is not available' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    const { data: existingBooking } = await supabaseAdmin
      .from('bookings')
      .select('id')
      .eq('slot_id', slotId)
      .in('status', ['confirmed', 'active'])
      .gte('end_time', startTime)
      .lte('start_time', endTime)
      .single();

    if (existingBooking) {
      return new Response(
        JSON.stringify({ error: 'Slot is already booked for this time period' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const hours = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60));
    const totalAmount = hours * parseFloat(slot.hourly_rate);

    const qrCode = `SMARTPARK-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .insert({
        user_id: user.id,
        vehicle_id: vehicleId,
        slot_id: slotId,
        start_time: startTime,
        end_time: endTime,
        status: 'confirmed',
        total_amount: totalAmount,
        qr_code: qrCode,
      })
      .select()
      .single();

    if (bookingError) {
      console.error('Error creating booking:', bookingError);
      return new Response(
        JSON.stringify({ error: bookingError.message }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    await supabaseAdmin
      .from('parking_slots')
      .update({ status: 'reserved' })
      .eq('id', slotId);

    await supabaseAdmin
      .from('notifications')
      .insert({
        user_id: user.id,
        title: 'Booking Confirmed',
        message: `Your parking spot ${slot.slot_number} has been booked from ${new Date(startTime).toLocaleString()} to ${new Date(endTime).toLocaleString()}`,
        type: 'success',
      });

    return new Response(
      JSON.stringify({ 
        message: 'Booking created successfully', 
        booking,
        totalAmount,
        qrCode 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 201 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
