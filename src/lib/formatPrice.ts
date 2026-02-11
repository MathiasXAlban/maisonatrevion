/**
 * Format a listing price, appending "/month" for rental listings.
 */
export const formatListingPrice = (
  price: number | null | undefined,
  currency?: string | null,
  metadata?: Record<string, any> | null,
  fallback = "Price on request"
): string => {
  if (!price) return fallback;

  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(price);

  const listingType = metadata?.listing_type;
  if (listingType === "For rent") {
    return `${formatted}/month`;
  }

  return formatted;
};
