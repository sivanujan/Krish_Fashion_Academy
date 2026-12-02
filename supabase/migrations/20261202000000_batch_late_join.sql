-- Add admin approval flag to keep a batch visible on the homepage after its start_date
alter table public.class_sessions
  add column if not exists allow_late_join boolean not null default false;

-- Expose allow_late_join at the end of public_sessions view (keeps online_join_url hidden)
create or replace view public.public_sessions as
select
  cs.id,
  cs.course_id,
  cs.batch_code,
  cs.title,
  cs.start_date,
  cs.second_date,
  cs.class_dates,
  cs.start_time,
  cs.end_time,
  cs.location,
  cs.mode,
  cs.price_cad,
  cs.discount_percent,
  cs.discount_label,
  cs.seats_total,
  cs.seats_left,
  cs.status,
  cs.is_published,
  cs.created_at,
  cs.updated_at,
  c.title as course_title,
  c.slug as course_slug,
  cs.allow_late_join
from public.class_sessions cs
left join public.courses c on c.id = cs.course_id
where cs.is_published = true;
