-- Keep photos outside PostgreSQL while retaining nullable legacy byte columns for existing installs.
alter table scans add column if not exists thumb_key text;
alter table evidence add column if not exists object_key text;
alter table evidence alter column bytes drop not null;
