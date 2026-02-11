
-- Deny anonymous access to sensitive tables (defense-in-depth)

-- profiles: contains emails and phone numbers
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles FOR SELECT TO anon USING (false);

-- contact_inquiries: contains customer emails, phones, messages
CREATE POLICY "Deny anonymous access to contact_inquiries"
ON public.contact_inquiries FOR SELECT TO anon USING (false);

-- inquiries: contains buyer-seller private messages
CREATE POLICY "Deny anonymous access to inquiries"
ON public.inquiries FOR SELECT TO anon USING (false);

-- email_verification_codes: contains verification codes
CREATE POLICY "Deny anonymous access to email_verification_codes"
ON public.email_verification_codes FOR SELECT TO anon USING (false);

-- user_roles: reveals admin accounts
CREATE POLICY "Deny anonymous access to user_roles"
ON public.user_roles FOR SELECT TO anon USING (false);

-- site_settings: contains configuration data
CREATE POLICY "Deny anonymous access to site_settings"
ON public.site_settings FOR SELECT TO anon USING (false);

-- favorites: reveals user browsing behavior
CREATE POLICY "Deny anonymous access to favorites"
ON public.favorites FOR SELECT TO anon USING (false);
