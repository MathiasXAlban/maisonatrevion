DROP POLICY IF EXISTS "Users can view approved listings" ON public.listings;
CREATE POLICY "Users can view approved listings" ON public.listings FOR SELECT USING (status IN ('approved', 'active'));