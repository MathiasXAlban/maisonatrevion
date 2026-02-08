
# Add Settings Tab to Dashboard

## What will be added
A new **Settings** tab in your dashboard where you can change your password. The form will ask for your current password, then your new password twice (for confirmation), and update it securely.

## How it will work
1. Enter your current password to verify your identity
2. Enter your new password
3. Confirm the new password (must match)
4. Click "Update Password" to save

The system will validate that:
- All fields are filled in
- The new password is at least 6 characters
- The two new password entries match
- Your current password is correct before making the change

You'll see a success or error message after submitting.

---

## Technical Details

### New file: `src/components/dashboard/AccountSettings.tsx`
- A form component with three password fields: current password, new password, confirm new password
- Client-side validation using state management
- Uses Supabase auth to verify the old password (by re-authenticating with `signInWithPassword`) and then calls `updateUser({ password })` to set the new one
- Toast notifications for success/error feedback

### Modified file: `src/pages/Dashboard.tsx`
- Add a new "Settings" tab (with a `Settings` icon) to the existing `TabsList`
- Add corresponding `TabsContent` rendering the `AccountSettings` component
