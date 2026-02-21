

# Promotional Pop-Up: "List Your Luxury Assets for Free"

## Overview
A timed pop-up dialog that appears 5 seconds after any page loads, informing visitors they can list luxury assets for free on Maison Atrevion. It follows the old-money European luxury aesthetic with Playfair Display headings, warm ivory tones, and antique gold accents.

## Behavior
- Appears 5 seconds after the site loads on any page
- Shows only once per session (tracked via `sessionStorage`) so it does not annoy returning visitors during the same browsing session
- Can be dismissed via a close button or clicking outside
- "Create Your Listing" button navigates to `/dashboard` (the listing creation page)
- Uses a subtle fade-in animation via framer-motion

## Design
- Full-screen overlay with semi-transparent dark backdrop
- Centered modal with warm ivory background matching the site palette
- Playfair Display serif font for the header
- Inter sans-serif for the description text
- Antique gold accent on the CTA button border/background
- Rounded corners, soft shadow for a premium feel
- Subtle fade-in and scale animation on entry

## Technical Details

### New File: `src/components/PromoPopup.tsx`
- A standalone component using the existing `Dialog` component from Radix UI
- Uses `useState` and `useEffect` with a `setTimeout` (5 seconds) to trigger display
- Checks `sessionStorage.getItem("promo_popup_shown")` to avoid repeat displays within a session
- Sets `sessionStorage.setItem("promo_popup_shown", "true")` once shown
- CTA button uses `react-router-dom`'s `useNavigate` to go to `/dashboard`
- Styled with Tailwind classes consistent with the existing design system (warm ivory, gold accents, Playfair Display)

### Modified File: `src/App.tsx`
- Import and render `<PromoPopup />` inside the `<BrowserRouter>` so it has access to routing, placed just after `<ScrollToTop />`

### Content
- **Header**: "List Your Luxury Assets for Free" (Playfair Display, serif)
- **Description**: "While Maison Atrevion is just getting started, you can create unlimited listings for luxury vehicles, high-end real estate, and fine watches -- completely free. No fees, no commissions, just curated exposure."
- **CTA Button**: "Create Your Listing" with gold accent styling

