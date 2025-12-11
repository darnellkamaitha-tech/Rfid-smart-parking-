INSERT INTO public.parking_slots (slot_number, floor, zone, slot_type, status, hourly_rate, daily_rate, x_position, y_position)
SELECT 
  CONCAT(floor_num::text, zone_letter, LPAD(slot_num::text, 2, '0')),
  floor_num,
  zone_letter,
  CASE 
    WHEN slot_num <= 7 THEN 'standard'
    WHEN slot_num = 8 THEN 'compact'
    WHEN slot_num = 9 THEN 'handicap'
    ELSE 'ev_charging'
  END,
  CASE WHEN random() > 0.3 THEN 'available' ELSE 'occupied' END,
  CASE 
    WHEN slot_num = 10 THEN 8.00
    WHEN slot_num = 9 THEN 4.00
    ELSE 5.00
  END,
  CASE 
    WHEN slot_num = 10 THEN 64.00
    WHEN slot_num = 9 THEN 32.00
    ELSE 40.00
  END,
  (zone_idx * 120) + ((slot_num - 1) % 5) * 80,
  (floor_num - 1) * 200 + ((slot_num - 1) / 5) * 100
FROM 
  generate_series(1, 3) AS floor_num,
  (VALUES ('A', 0), ('B', 1), ('C', 2), ('D', 3)) AS zones(zone_letter, zone_idx),
  generate_series(1, 10) AS slot_num
ON CONFLICT (slot_number) DO NOTHING;
