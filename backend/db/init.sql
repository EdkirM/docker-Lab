create table if not exists notes (
  id serial primary key,
  body text not null,
  created_at timestamptz not null default now()
);
