-- RLS policies call this helper while serving published public rows and CMS
-- operations. Grant the roles the minimum schema/function permissions required
-- to evaluate those policies. Keep `private` out of PostgREST's exposed schemas.
grant usage on schema private to anon, authenticated;
grant execute on function private.is_authorized_admin() to anon, authenticated;
