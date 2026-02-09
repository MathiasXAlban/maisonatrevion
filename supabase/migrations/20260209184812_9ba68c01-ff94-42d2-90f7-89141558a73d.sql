CREATE POLICY "Admins can create listings for any user"
ON public.listings
FOR INSERT
WITH CHECK (is_current_user_admin());