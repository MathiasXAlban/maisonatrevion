
-- Create contact inquiries table for the contact form
CREATE TABLE public.contact_inquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- Only admins can view contact inquiries
CREATE POLICY "Admins can view contact inquiries"
  ON public.contact_inquiries FOR SELECT
  USING (public.is_current_user_admin());

-- Only admins can update contact inquiries (mark as read)
CREATE POLICY "Admins can update contact inquiries"
  ON public.contact_inquiries FOR UPDATE
  USING (public.is_current_user_admin());

-- Only admins can delete contact inquiries
CREATE POLICY "Admins can delete contact inquiries"
  ON public.contact_inquiries FOR DELETE
  USING (public.is_current_user_admin());

-- Anyone can submit a contact inquiry
CREATE POLICY "Anyone can submit contact inquiries"
  ON public.contact_inquiries FOR INSERT
  WITH CHECK (true);
