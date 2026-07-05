CREATE TABLE public.concierge_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  desired_item TEXT NOT NULL,
  budget TEXT NOT NULL,
  timing TEXT NOT NULL,
  preferences TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  contact_method TEXT NOT NULL,
  readiness TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CONSTRAINT concierge_requests_status_check
    CHECK (status IN ('new', 'in_progress', 'completed', 'archived')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.concierge_requests ENABLE ROW LEVEL SECURITY;

-- Anyone (including unauthenticated visitors) can submit a request
CREATE POLICY "Anyone can submit a concierge request"
  ON public.concierge_requests FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Only admins can read, update, or delete requests
CREATE POLICY "Admins can manage concierge requests"
  ON public.concierge_requests FOR SELECT TO authenticated
  USING (public.is_current_user_admin());

CREATE POLICY "Admins can update concierge requests"
  ON public.concierge_requests FOR UPDATE TO authenticated
  USING (public.is_current_user_admin())
  WITH CHECK (public.is_current_user_admin());

CREATE POLICY "Admins can delete concierge requests"
  ON public.concierge_requests FOR DELETE TO authenticated
  USING (public.is_current_user_admin());

CREATE INDEX idx_concierge_requests_status ON public.concierge_requests(status);
CREATE INDEX idx_concierge_requests_created_at ON public.concierge_requests(created_at DESC);
