-- Seed data: one active room type (Double Queen) and 10 test rooms.
-- Real inventory must be entered in /admin before launch — see the warning
-- banner driven by pricing_settings.real_rooms_confirmed.

insert into room_types (
  name, slug, description, room_price_cents,
  max_guests, max_adults, min_adults, max_cribs, max_cots,
  is_active, sort_order
) values (
  'Double Queen Room',
  'double-queen',
  'Two queen beds, comfortably sleeping a family for the whole weekend.',
  79900,
  8, 6, 1, 2, 2,
  true, 1
);

insert into rooms (room_type_id, status)
select rt.id, 'available'
from room_types rt
cross join generate_series(1, 10) as g
where rt.slug = 'double-queen';
