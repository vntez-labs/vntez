-- App submissions are stored as rows in public.apps, not in a separate queue table.
-- Keep active, inactive, and draft applications; remove old approval-queue rows.
begin;

delete from public.apps
where status in ('pending', 'rejected');

commit;
