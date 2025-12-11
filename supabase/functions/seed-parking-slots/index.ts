import { corsHeaders } from "@shared/cors.ts";
import { getSupabaseAdmin } from "@shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders, status: 200 });
  }

  try {
    const supabase = getSupabaseAdmin();

    const { count } = await supabase
      .from('parking_slots')
      .select('*', { count: 'exact', head: true });

    if (count && count > 0) {
      return new Response(
        JSON.stringify({ message: 'Parking slots already seeded', count }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const slots = [];
    const zones = ['A', 'B', 'C', 'D'];
    const slotTypes = ['standard', 'compact', 'handicap', 'ev_charging'];
    
    for (let floor = 1; floor <= 3; floor++) {
      for (const zone of zones) {
        for (let i = 1; i <= 10; i++) {
          const slotNumber = `${floor}${zone}${i.toString().padStart(2, '0')}`;
          const slotType = i <= 7 ? 'standard' : i === 8 ? 'compact' : i === 9 ? 'handicap' : 'ev_charging';
          const hourlyRate = slotType === 'ev_charging' ? 8.00 : slotType === 'handicap' ? 4.00 : 5.00;
          
          slots.push({
            slot_number: slotNumber,
            floor: floor,
            zone: zone,
            slot_type: slotType,
            status: Math.random() > 0.3 ? 'available' : 'occupied',
            hourly_rate: hourlyRate,
            daily_rate: hourlyRate * 8,
            x_position: (zones.indexOf(zone) * 120) + ((i - 1) % 5) * 80,
            y_position: (floor - 1) * 200 + Math.floor((i - 1) / 5) * 100,
          });
        }
      }
    }

    const { data, error } = await supabase
      .from('parking_slots')
      .insert(slots)
      .select();

    if (error) {
      console.error('Error seeding parking slots:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    return new Response(
      JSON.stringify({ message: 'Parking slots seeded successfully', count: data.length }),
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
