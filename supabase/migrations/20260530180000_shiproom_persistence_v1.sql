-- ShipRoom Accra — persistence v1 (applied to Cursor Ghana Build OS)
-- Project: Cursor Ghana Build OS / ShipRoom Accra
-- Auth: email+password, email confirmation OFF, role from signup metadata

-- =============================================================================
-- Extensions
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- Enums
-- =============================================================================
CREATE TYPE public.user_role AS ENUM (
  'visitor',
  'builder',
  'mentor',
  'organizer'
);

CREATE TYPE public.project_stage AS ENUM (
  'idea',
  'building',
  'needs_help',
  'polishing',
  'demo_ready',
  'shipped'
);

CREATE TYPE public.help_request_status AS ENUM (
  'open',
  'claimed',
  'resolved'
);

CREATE TYPE public.activity_event_type AS ENUM (
  'project_added',
  'project_edited',
  'stage_changed',
  'help_requested',
  'help_claimed',
  'help_resolved',
  'demo_ready',
  'shipped'
);

-- =============================================================================
-- profiles
-- =============================================================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 80),
  role public.user_role NOT NULL DEFAULT 'builder',
  mentor_is_available boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profiles_role_idx ON public.profiles (role);

COMMENT ON TABLE public.profiles IS 'App profile per auth user; role chosen at signup (validated in trigger).';

-- =============================================================================
-- projects
-- =============================================================================
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  team_name text NOT NULL CHECK (char_length(team_name) BETWEEN 1 AND 80),
  project_name text NOT NULL CHECK (char_length(project_name) BETWEEN 1 AND 80),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 500),
  track text NOT NULL DEFAULT 'General' CHECK (char_length(track) BETWEEN 1 AND 60),
  stage public.project_stage NOT NULL DEFAULT 'idea',
  help_needed boolean NOT NULL DEFAULT false,
  help_summary text CHECK (help_summary IS NULL OR char_length(help_summary) <= 200),
  demo_ready boolean NOT NULL DEFAULT false,
  shipped boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX projects_stage_idx ON public.projects (stage);
CREATE INDEX projects_help_needed_idx ON public.projects (help_needed) WHERE help_needed = true;
CREATE INDEX projects_demo_ready_idx ON public.projects (demo_ready) WHERE demo_ready = true;
CREATE INDEX projects_shipped_idx ON public.projects (shipped, updated_at DESC) WHERE shipped = true;
CREATE INDEX projects_owner_idx ON public.projects (owner_profile_id);

-- =============================================================================
-- help_requests
-- =============================================================================
CREATE TABLE public.help_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 500),
  status public.help_request_status NOT NULL DEFAULT 'open',
  claimed_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT help_requests_claimed_consistency CHECK (
    (status = 'open' AND claimed_by IS NULL)
    OR (status IN ('claimed', 'resolved') AND claimed_by IS NOT NULL)
  )
);

CREATE INDEX help_requests_project_idx ON public.help_requests (project_id);
CREATE INDEX help_requests_status_idx ON public.help_requests (status) WHERE status = 'open';

-- =============================================================================
-- activity_events (append-only feed)
-- =============================================================================
CREATE TABLE public.activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 280),
  project_id uuid REFERENCES public.projects (id) ON DELETE SET NULL,
  actor_profile_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  event_type public.activity_event_type NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX activity_events_created_idx ON public.activity_events (created_at DESC);
CREATE INDEX activity_events_project_idx ON public.activity_events (project_id);

-- =============================================================================
-- updated_at trigger
-- =============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER projects_set_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER help_requests_set_updated_at
  BEFORE UPDATE ON public.help_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- Auth signup → profile (role + full_name from user_metadata)
-- =============================================================================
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

  -- Demo-safe: organizer is assigned in Dashboard/SQL only, not via signup metadata.
  safe_role := CASE meta_role
    WHEN 'visitor' THEN 'visitor'::public.user_role
    WHEN 'mentor' THEN 'mentor'::public.user_role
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

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- RLS helpers (SECURITY DEFINER, narrow) — before triggers that reference them
-- =============================================================================
CREATE OR REPLACE FUNCTION public.is_organizer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'organizer'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_mentor_or_organizer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('mentor', 'organizer')
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_projects()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('builder', 'mentor', 'organizer')
  );
$$;

-- Prevent self-promotion to organizer (organizers assigned via Dashboard/SQL).
CREATE OR REPLACE FUNCTION public.enforce_profile_role_on_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_organizer() THEN
    RAISE EXCEPTION 'Only organizers can change profile roles';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_enforce_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_profile_role_on_update();

-- =============================================================================
-- Row Level Security
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_public"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_update_organizer"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_organizer())
  WITH CHECK (public.is_organizer());

-- projects
CREATE POLICY "projects_select_public"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "projects_insert_authenticated"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (
    public.can_manage_projects()
    AND owner_profile_id = auth.uid()
  );

CREATE POLICY "projects_update_owner"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (owner_profile_id = auth.uid())
  WITH CHECK (owner_profile_id = auth.uid());

CREATE POLICY "projects_update_organizer"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_organizer())
  WITH CHECK (public.is_organizer());

CREATE POLICY "projects_delete_organizer"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_organizer());

-- help_requests
CREATE POLICY "help_requests_select_public"
  ON public.help_requests FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "help_requests_insert_owner_or_organizer"
  ON public.help_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_organizer()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.owner_profile_id = auth.uid()
    )
  );

CREATE POLICY "help_requests_update_owner"
  ON public.help_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.owner_profile_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.owner_profile_id = auth.uid()
    )
  );

CREATE POLICY "help_requests_claim_mentor"
  ON public.help_requests FOR UPDATE
  TO authenticated
  USING (
    public.is_mentor_or_organizer()
    AND status = 'open'
  )
  WITH CHECK (
    public.is_mentor_or_organizer()
    AND status IN ('claimed', 'resolved')
    AND claimed_by = auth.uid()
  );

CREATE POLICY "help_requests_manage_organizer"
  ON public.help_requests FOR UPDATE
  TO authenticated
  USING (public.is_organizer())
  WITH CHECK (public.is_organizer());

CREATE POLICY "help_requests_delete_organizer"
  ON public.help_requests FOR DELETE
  TO authenticated
  USING (public.is_organizer());

-- activity_events (append-only for non-organizers)
CREATE POLICY "activity_events_select_public"
  ON public.activity_events FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "activity_events_insert_authenticated"
  ON public.activity_events FOR INSERT
  TO authenticated
  WITH CHECK (
    actor_profile_id IS NULL
    OR actor_profile_id = auth.uid()
    OR public.is_organizer()
  );

CREATE POLICY "activity_events_delete_organizer"
  ON public.activity_events FOR DELETE
  TO authenticated
  USING (public.is_organizer());

-- =============================================================================
-- Realtime (Supabase publication)
-- =============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;
ALTER PUBLICATION supabase_realtime ADD TABLE public.help_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_events;
