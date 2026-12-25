-- A booking with several rooms has several holds sharing one Stripe session,
-- so this index must not be unique.
drop index if exists room_holds_stripe_session_idx;
create index room_holds_stripe_session_idx on room_holds(stripe_checkout_session_id)
  where stripe_checkout_session_id is not null;

-- Only the website's server may hold, release, or book rooms.
revoke execute on function hold_room_for_type(uuid, text, timestamptz) from public, anon, authenticated;
revoke execute on function release_room_hold(uuid) from public, anon, authenticated;
revoke execute on function attach_checkout_session_to_holds(uuid[], text) from public, anon, authenticated;
revoke execute on function book_room_for_type(uuid) from public, anon, authenticated;
grant execute on function hold_room_for_type(uuid, text, timestamptz) to service_role;
grant execute on function release_room_hold(uuid) to service_role;
grant execute on function attach_checkout_session_to_holds(uuid[], text) to service_role;
grant execute on function book_room_for_type(uuid) to service_role;

alter function set_updated_at() set search_path = '';
alter function hold_room_for_type(uuid, text, timestamptz) set search_path = public;
alter function release_room_hold(uuid) set search_path = public;
alter function attach_checkout_session_to_holds(uuid[], text) set search_path = public;
alter function book_room_for_type(uuid) set search_path = public;
