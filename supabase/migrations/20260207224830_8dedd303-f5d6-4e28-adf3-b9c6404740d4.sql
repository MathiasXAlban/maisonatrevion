
-- Drop restrictive delete policy
DROP POLICY "Users can delete own pending listings" ON public.listings;

-- Allow users to delete any of their own listings
CREATE POLICY "Users can delete own listings"
ON public.listings FOR DELETE
USING (auth.uid() = user_id);

-- Drop restrictive update policy
DROP POLICY "Users can update own listings" ON public.listings;

-- Allow users to update own listings (but not change is_featured or set status to approved)
CREATE POLICY "Users can update own listings"
ON public.listings FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id AND is_featured = false AND status IN ('pending', 'draft', 'active', 'under_offer', 'reserved', 'sold'));
