
-- Table to store temporary email verification codes
CREATE TABLE public.email_verification_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('current_email', 'new_email')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '10 minutes'),
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_verification_codes ENABLE ROW LEVEL SECURITY;

-- Users can only view their own codes
CREATE POLICY "Users can view own verification codes"
ON public.email_verification_codes
FOR SELECT
USING (auth.uid() = user_id);

-- Edge function (service role) will insert codes, so no INSERT policy for users needed
-- Users cannot update or delete codes
