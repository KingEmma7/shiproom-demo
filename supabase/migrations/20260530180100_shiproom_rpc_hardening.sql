-- Revoke public RPC access to SECURITY DEFINER helpers (Supabase advisor)
ALTER FUNCTION public.set_updated_at() SET search_path = public;

REVOKE ALL ON FUNCTION public.is_organizer() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_mentor_or_organizer() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.can_manage_projects() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_profile_role_on_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
