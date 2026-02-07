
-- Create inquiries table for contact seller form
CREATE TABLE public.inquiries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    seller_id uuid NOT NULL,
    sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    message text NOT NULL,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Anyone can insert an inquiry (even unauthenticated visitors)
CREATE POLICY "Anyone can create inquiries"
ON public.inquiries FOR INSERT
WITH CHECK (true);

-- Sellers can view inquiries for their listings
CREATE POLICY "Sellers can view their inquiries"
ON public.inquiries FOR SELECT
USING (auth.uid() = seller_id);

-- Admins can view all inquiries
CREATE POLICY "Admins can view all inquiries"
ON public.inquiries FOR SELECT
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Sellers can update (mark as read) their inquiries
CREATE POLICY "Sellers can update their inquiries"
ON public.inquiries FOR UPDATE
USING (auth.uid() = seller_id);
