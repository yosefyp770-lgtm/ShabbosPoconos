-- Atomically releases expired holds, then claims one available room of the
-- given type for a new hold. FOR UPDATE SKIP LOCKED means two concurrent
-- callers can never claim the same room, and a sold-out type simply returns
-- no row rather than blocking.
create or replace function hold_room_for_type(
  p_room_type_id uuid,
  p_session_token text,
  p_expires_at timestamptz
) returns uuid
language plpgsql
as $$
declare
  v_room_id uuid;
begin
  -- release any holds whose Stripe Checkout session expired without paying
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

  update rooms set status = 'on_hold' where id = v_room_id;

  insert into room_holds (room_id, session_token, expires_at)
  values (v_room_id, p_session_token, p_expires_at);

  return v_room_id;
end;
$$;

-- Releases a single hold (used when Stripe session creation fails partway
-- through, or a checkout session expires/is cancelled).
create or replace function release_room_hold(p_room_id uuid) returns void
language plpgsql
as $$
begin
  update rooms set status = 'available' where id = p_room_id and status = 'on_hold';
  delete from room_holds where room_id = p_room_id;
end;
$$;

-- Attaches a Stripe Checkout session id to a set of holds once the session
-- has been created, so the webhook can find them later.
create or replace function attach_checkout_session_to_holds(
  p_room_ids uuid[],
  p_session_id text
) returns void
language sql
as $$
  update room_holds
  set stripe_checkout_session_id = p_session_id
  where room_id = any(p_room_ids);
$$;
