
-- Allow admins to update all inquiries (e.g. mark read/unread)
CREATE POLICY "Admins can update all inquiries"
ON public.inquiries
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to delete all inquiries
CREATE POLICY "Admins can delete all inquiries"
ON public.inquiries
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));
