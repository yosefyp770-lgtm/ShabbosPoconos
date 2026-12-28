-- How much of a payment went back to the guest, so half refunds add up.
alter table payments add column refunded_cents integer not null default 0;
update payments set refunded_cents = amount_cents where status = 'refunded';
alter table payments add constraint payments_refunded_cents_check
  check (refunded_cents >= 0 and refunded_cents <= amount_cents);
