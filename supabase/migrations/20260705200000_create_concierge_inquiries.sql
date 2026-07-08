CREATE TABLE public.concierge_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CONSTRAINT concierge_inquiries_status_check
    CHECK (status IN ('new', 'read', 'replied', 'archived')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.concierge_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a concierge inquiry"
  ON public.concierge_inquiries FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can read concierge inquiries"
  ON public.concierge_inquiries FOR SELECT TO authenticated
  USING (public.is_current_user_admin());

CREATE POLICY "Admins can update concierge inquiries"
  ON public.concierge_inquiries FOR UPDATE TO authenticated
  USING (public.is_current_user_admin())
  WITH CHECK (public.is_current_user_admin());

CREATE POLICY "Admins can delete concierge inquiries"
  ON public.concierge_inquiries FOR DELETE TO authenticated
  USING (public.is_current_user_admin());

CREATE INDEX idx_concierge_inquiries_status ON public.concierge_inquiries(status);
CREATE INDEX idx_concierge_inquiries_created_at ON public.concierge_inquiries(created_at DESC);
