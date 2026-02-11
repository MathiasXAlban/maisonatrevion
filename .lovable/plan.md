

## Admin: Manage Listings Per User

### Overview
Add a "Manage Listings" button to each user row in the Admin Users page. Clicking it navigates to the Admin Listings page, pre-filtered to show only that user's listings. A visible banner will indicate whose listings are being viewed, with a quick way to clear the filter.

### Changes

**1. Admin Users page (`src/pages/admin/AdminUsers.tsx`)**
- Add a "Manage Listings" icon button (using the `Package` icon already imported) next to each user's action buttons.
- Clicking it navigates to `/admin/listings?user={userId}&userName={encodedName}`.
- This button is available for all users (including the admin's own account).

**2. Admin Listings page (`src/pages/admin/AdminListings.tsx`)**
- Read `user` and `userName` query parameters from the URL.
- When `user` is present, filter the listings query with `.eq("user_id", userId)`.
- Display an info banner at the top showing "Showing listings for [User Name / Email]" with a "Clear filter" / "Show all" button that removes the query params.
- All existing functionality (edit, delete, status change, approve, reject, feature, review, create) continues to work as-is within the filtered view.

### Technical Details

- No database or RLS changes needed -- admins already have full access to all listings via existing RLS policies.
- No new components needed -- this reuses existing AdminListings functionality with an added URL-based filter (consistent with the project's URL-driven state management pattern).
- The `useSearchParams` hook is already imported in AdminListings; the `user` param will be added alongside the existing `status` param handling.

