

## Remove /admin/setup Route

Since the first admin account has already been created, the `/admin/setup` route and its associated page component are no longer needed. Removing them reduces the attack surface.

### Changes

1. **src/App.tsx** -- Remove the `AdminSetup` import and the `<Route path="/admin/setup" ...>` line.
2. **src/pages/admin/AdminSetup.tsx** -- Delete this file entirely, as it is no longer referenced.
3. **supabase/functions/admin-setup/index.ts** -- Delete this edge function and remove its deployment, since no frontend route calls it anymore.

This is a straightforward cleanup with no impact on existing functionality.

