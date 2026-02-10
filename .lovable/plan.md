
# Custom Email Domain Setup with Resend

## Overview
Configure your app to send all authentication emails (email verification on signup and password reset) from your own domain **maisonatrevion.com** using Resend, instead of the default system emails.

## What will change
- **Signup verification emails** will be sent from `noreply@maisonatrevion.com` with your brand styling
- **Password reset emails** will be sent from `noreply@maisonatrevion.com` with your brand styling
- Two new backend functions will handle the email sending via Resend

## Implementation Steps

### 1. Create "send-verification-email" backend function
A new backend function that sends a branded email verification email when a user signs up. It will:
- Accept the user's email and a confirmation link
- Use Resend to send a professionally styled HTML email from `noreply@maisonatrevion.com`
- Include your brand name "Maison Atrevion" in the email template

### 2. Create "send-password-reset" backend function
A new backend function that sends a branded password reset email. It will:
- Accept the user's email
- Generate a password reset link using the admin API
- Use Resend to send a styled HTML email from `noreply@maisonatrevion.com`

### 3. Update the Signup flow (Auth.tsx)
After a successful signup, instead of relying on the default verification email, the app will call the new `send-verification-email` backend function to send the branded email.

### 4. Update the Forgot Password flow (ForgotPassword.tsx)
Instead of using the default `resetPasswordForEmail`, the app will call the `send-password-reset` backend function which sends the reset email via Resend from your domain.

### 5. Update backend configuration
Register the two new functions in the config so they can be called from the frontend.

---

## Technical Details

### Backend function: `send-verification-email/index.ts`
- Uses `npm:resend@2.0.0` with the existing `RESEND_API_KEY` secret
- Sender: `Maison Atrevion <noreply@maisonatrevion.com>`
- Accepts: `{ email, confirmationUrl }`
- Sends branded HTML verification email

### Backend function: `send-password-reset/index.ts`
- Uses `npm:resend@2.0.0` and Supabase admin API (service role key) to generate a reset link
- Sender: `Maison Atrevion <noreply@maisonatrevion.com>`
- Accepts: `{ email }`
- Generates a password reset link via `admin.generateLink()` and sends it via Resend

### Auth.tsx changes
- After `signUp()` succeeds, call the `send-verification-email` function with the user's email and a confirmation URL pointing to the app

### ForgotPassword.tsx changes
- Replace `supabase.auth.resetPasswordForEmail()` with a call to the `send-password-reset` backend function

### supabase/config.toml changes
- Add `verify_jwt = false` entries for both new functions (they handle auth internally)

### Email templates
Both emails will have clean, minimal HTML styling consistent with a luxury brand aesthetic -- dark text, elegant typography, clear call-to-action buttons.
