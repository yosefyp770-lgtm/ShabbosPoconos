-- Used by the admin "New Booking" flow: claims a room directly as booked
-- (no hold step, since a human is completing the booking right now), still
-- using FOR UPDATE SKIP LOCKED so it can never race with the public site or
-- another admin for the same room.
create or replace function book_room_for_type(p_room_type_id uuid) returns uuid
language plpgsql
as $$
declare
  v_room_id uuid;
begin
  update rooms
  set status = 'available'
  where status = 'on_hold'
    and id in (select room_id from room_holds where expires_at < now());

  delete from room_holds where expires_at < now();

  select id into v_room_id
  from rooms
  where room_type_id = p_room_type_id
    and status = 'available'
  order by created_at
  limit 1
  for update skip locked;

  if v_room_id is null then
    return null;
  end if;

  update rooms set status = 'booked' where id = v_room_id;
  return v_room_id;
end;
$$;
