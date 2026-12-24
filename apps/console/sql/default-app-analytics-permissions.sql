-- App-scoped Analytics defaults. Admin and Developer can read and write,
-- Viewer can read, and Member receives no Analytics permission.
-- The Console app's Admin role also receives cross-app analytics:admin.
begin;

insert into public.iam_role_permissions (role_id, permission)
select r.id, defaults.permission
from public.iam_roles as r
join (
  values
    ('admin', 'analytics:read'),
    ('admin', 'analytics:write'),
    ('developer', 'analytics:read'),
    ('developer', 'analytics:write'),
    ('viewer', 'analytics:read')
) as defaults(role_suffix, permission)
  on r.id = r.app_id || ':' || defaults.role_suffix
where r.app_id is not null

union

select r.id, 'analytics:admin'
from public.iam_roles as r
where r.app_id = 'vntez'
  and r.id = 'vntez:admin'

on conflict (role_id, permission) do nothing;

commit;
