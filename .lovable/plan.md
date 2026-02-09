

## Problem

When an admin creates a listing, the listing's `user_id` is the admin's account ID. When a buyer clicks "Contact Seller," the inquiry is saved with `seller_id` = admin's user ID. Currently:

1. The inquiry goes into the `inquiries` table with the admin as the "seller"
2. Admins don't use the regular seller dashboard, so they'd never see these messages
3. The admin panel only shows `contact_inquiries` (general site inquiries), not listing-specific `inquiries`

## Solution

Two changes to fully resolve this:

### 1. Add an "Inquiries" section to the Admin Panel

Add a new admin page (or tab within existing admin views) that shows **all** listing inquiries from the `inquiries` table -- not just those for admin-created listings, but all inquiries across the platform. This gives admins full visibility.

- Reuse the existing admin sidebar navigation pattern
- Show inquiry details: buyer name, email, phone, message, linked listing title, date, read/unread status
- Allow marking as read/unread and replying via email (mailto link)
- Admins already have an RLS SELECT policy on the `inquiries` table (`has_role(auth.uid(), 'admin')`)

### 2. Route to Admin Panel from Navigation

Add an "Inquiries" link in the admin sidebar (in `AdminLayout.tsx`) pointing to the new `/admin/inquiries` route, and register that route in `App.tsx`.

## Technical Details

### New file: `src/pages/admin/AdminInquiries.tsx`
- Fetch all rows from `inquiries` table with a join to `listings` for title/category
- Display in an expandable card layout (similar to `AdminContactInquiries`)
- Include read/unread toggle, reply via email, and delete functionality
- Show unread count in the header

### Modified files:
- **`src/components/admin/AdminLayout.tsx`** -- Add "Inquiries" nav link with a mail icon
- **`src/App.tsx`** -- Register `/admin/inquiries` route

### No database changes needed
- The `inquiries` table already has an admin SELECT policy
- Admin UPDATE policy is missing (only sellers can update), so we'll add an RLS policy: `Admins can update all inquiries` and `Admins can delete all inquiries` via a migration

