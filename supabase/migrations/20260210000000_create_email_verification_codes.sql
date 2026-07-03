-- Create email_verification_codes table
CREATE TABLE public.email_verification_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  type TEXT NOT NULL CONSTRAINT email_verification_codes_type_check CHECK (type = ANY (ARRAY['current_email'::text, 'new_email'::text, 'email_change'::text])),
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '10 minutes')
);

-- Enable RLS
ALTER TABLE public.email_verification_codes ENABLE ROW LEVEL SECURITY;

-- Only the service role (edge functions) should touch this table
CREATE POLICY "Users can view own verification codes"
  ON public.email_verification_codes FOR SELECT
  USING (auth.uid() = user_id);

-- Index for fast lookup by user and code
CREATE INDEX idx_email_verification_codes_user_id ON public.email_verification_codes(user_id);
CREATE INDEX idx_email_verification_codes_code ON public.email_verification_codes(code);
