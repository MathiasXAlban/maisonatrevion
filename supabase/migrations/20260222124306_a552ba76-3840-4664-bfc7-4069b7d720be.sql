
-- Create listing_reports table
CREATE TABLE public.listing_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  phone TEXT,
  reason TEXT NOT NULL,
  is_reviewed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.listing_reports ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a report
CREATE POLICY "Anyone can submit listing reports"
ON public.listing_reports
FOR INSERT
WITH CHECK (true);

-- Admins can view all reports
CREATE POLICY "Admins can view listing reports"
ON public.listing_reports
FOR SELECT
USING (is_current_user_admin());

-- Admins can update reports
CREATE POLICY "Admins can update listing reports"
ON public.listing_reports
FOR UPDATE
USING (is_current_user_admin());

-- Admins can delete reports
CREATE POLICY "Admins can delete listing reports"
ON public.listing_reports
FOR DELETE
USING (is_current_user_admin());

-- Deny anonymous access
CREATE POLICY "Deny anonymous access to listing_reports"
ON public.listing_reports
FOR SELECT
USING (false);
