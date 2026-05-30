-- Live demo: allow organizer role from signup metadata (email confirmation off).
-- Production hardening: remove organizer branch and assign organizers via SQL only.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  meta_role text;
  safe_role public.user_role;
  safe_name text;
BEGIN
  meta_role := lower(trim(COALESCE(NEW.raw_user_meta_data->>'role', 'builder')));
  safe_name := trim(COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(COALESCE(NEW.email, 'builder'), '@', 1)
  ));

  safe_role := CASE meta_role
    WHEN 'visitor' THEN 'visitor'::public.user_role
    WHEN 'mentor' THEN 'mentor'::public.user_role
    WHEN 'organizer' THEN 'organizer'::public.user_role
    WHEN 'builder' THEN 'builder'::public.user_role
    ELSE 'builder'::public.user_role
  END;

  INSERT INTO public.profiles (id, full_name, role, mentor_is_available)
  VALUES (
    NEW.id,
    safe_name,
    safe_role,
    safe_role = 'mentor'::public.user_role
  );

  RETURN NEW;
END;
$$;
