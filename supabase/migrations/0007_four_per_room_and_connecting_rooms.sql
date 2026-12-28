-- Up to 4 people per room, any mix of adults and children, no adult required.
-- Under-2s are not limited or counted.
alter table room_types
  alter column max_guests set default 4,
  alter column max_adults set default 4,
  alter column min_adults set default 0;

comment on column room_types.max_guests is
  'Adults plus children. Under-2s are not counted.';

update room_types set max_guests = 4, max_adults = 4, min_adults = 0
where slug = 'double-queen';

-- Guests booking 2+ rooms can ask for two of them to have a door between them.
alter table booking_rooms
  add column if not exists connecting boolean not null default false;

comment on column booking_rooms.connecting is
  'Guest asked for this room to connect to the other flagged room in the same booking.';
