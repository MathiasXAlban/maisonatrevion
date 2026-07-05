-- Create admin email allowlist table
CREATE TABLE public.admin_allowlist (
  email TEXT PRIMARY KEY,
  added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Only service role can touch this table — no RLS bypass possible via anon/user keys
ALTER TABLE public.admin_allowlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No public access to admin allowlist"
  ON public.admin_allowlist FOR ALL TO anon, authenticated USING (false);

-- Seed the initial approved admin email
INSERT INTO public.admin_allowlist (email) VALUES ('albanmathias2009@gmail.com');

-- Rebuild is_current_user_admin to enforce the allowlist as a hard gate
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS BOOLEAN AS $$
DECLARE
  _uid uuid := auth.uid();
  _email text := auth.email();
BEGIN
  -- Must have a valid session
  IF _uid IS NULL OR _email IS NULL THEN
    RETURN false;
  END IF;

  -- Email must be in the allowlist — hard gate, no exceptions
  IF NOT EXISTS (
    SELECT 1 FROM public.admin_allowlist WHERE email = lower(_email)
  ) THEN
    RETURN false;
  END IF;

  -- Must also have the admin role assigned in user_roles
  RETURN public.has_role(_uid, 'admin'::app_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;
