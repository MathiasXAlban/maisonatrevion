
## Image Aspect Ratio Handling

### The Problem
Currently, all listing images are displayed with a fixed `aspect-[4/3]` container and `object-cover`, which crops images that don't match that ratio — tall/portrait images lose their sides, and very wide images lose top/bottom.

### Solution: Use `object-contain` with a Background Fill

Instead of cropping, we switch to `object-contain` so the full image is always visible, and fill the leftover space with a subtle background color (matching the site's muted tone). This preserves the clean, uniform card grid while never cutting off important parts of a photo.

### Where Changes Apply

1. **Listing Cards** (`src/components/ListingCard.tsx`)
   - Change the image from `object-cover` to `object-contain` inside the existing `aspect-[4/3]` container
   - Add a `bg-muted` background so empty space looks intentional

2. **Listing Detail Page** (`src/pages/ListingDetail.tsx`)
   - Same treatment on the main gallery image (line ~110)
   - Thumbnails can stay as `object-cover` since small crops are fine there

3. **Category Cards, Hero, etc.** — no change needed (these are decorative/editorial images you control)

### Technical Details

For each affected image, the change is simply:
- Container keeps `aspect-[4/3] bg-muted`
- Image class changes from `object-cover` to `object-contain`

This is a minimal, non-breaking change — a few lines in two files.
