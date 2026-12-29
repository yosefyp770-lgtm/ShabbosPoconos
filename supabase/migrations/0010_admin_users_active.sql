-- Removing an admin turns the login off and keeps the history of what they did.
alter table admin_users add column is_active boolean not null default true;
