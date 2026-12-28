-- Up to 6 people per room, any mix of adults and children. Under-2s are not counted.
alter table room_types
  alter column max_guests set default 6,
  alter column max_adults set default 6;

update room_types set max_guests = 6, max_adults = 6 where slug = 'double-queen';
