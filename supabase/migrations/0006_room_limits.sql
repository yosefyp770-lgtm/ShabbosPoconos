-- Up to 6 people per room (babies included), with one crib and one cot.
alter table room_types
  alter column max_guests set default 6,
  alter column max_cribs set default 1,
  alter column max_cots set default 1;

update room_types set max_guests = 6, max_adults = 6, max_cribs = 1, max_cots = 1
where slug = 'double-queen';
