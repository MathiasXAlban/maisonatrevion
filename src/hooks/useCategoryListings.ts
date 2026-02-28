import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import CategoryPageLayout, { CategoryListing } from "@/components/CategoryPageLayout";
import { formatListingPrice } from "@/lib/formatPrice";

interface UseCategoryListingsOptions {
  categoryKey: string;
}

export const useCategoryListings = ({ categoryKey }: UseCategoryListingsOptions) => {
  const [listings, setListings] = useState<CategoryListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("category", categoryKey)
        .in("status", ["approved", "active", "under_offer", "reserved", "sold"])
        .order("created_at", { ascending: false });

      if (error) throw error;

      const mapped: CategoryListing[] = (data || []).map((l) => {
        const meta = (l.metadata as Record<string, any>) || {};
        let tags: string[] = meta.tags || [];

        // Auto-generate tags from metadata fields if tags array is empty
        if (tags.length === 0) {
          const autoTags: string[] = [];
          // Real estate: country, city from location
          if (l.location) {
            const parts = l.location.split(", ").map((s: string) => s.trim()).filter(Boolean);
            autoTags.push(...parts);
          }
          // All categories: key metadata fields
          if (meta.brand) autoTags.push(meta.brand);
          if (meta.model) autoTags.push(meta.model);
          if (meta.property_type) autoTags.push(meta.property_type);
          if (meta.vehicle_type) autoTags.push(meta.vehicle_type);
          if (meta.case_material) autoTags.push(meta.case_material);
          if (meta.watch_type) autoTags.push(meta.watch_type);
          if (meta.listing_type) autoTags.push(meta.listing_type);
          if (meta.condition) autoTags.push(meta.condition);
          if (meta.area_district) autoTags.push(meta.area_district);
          tags = autoTags.filter(Boolean);
        }

        const priceStr = formatListingPrice(l.price, l.currency, meta);

        return {
          id: l.id,
          title: l.title,
          category: categoryKey === "real_estate" ? "Real Estate" : categoryKey === "automobiles" ? "Automobiles" : "Timepieces",
          price: priceStr,
          priceValue: l.price || 0,
          location: l.location || "",
          image: l.images?.[0] || "/placeholder.svg",
          href: `/listing/${l.id}`,
          tags,
          status: l.status,
          rawPrice: l.price,
          currency: l.currency,
          metadata: meta,
        };
      });

      setListings(mapped);
    } catch (err) {
      console.error("Error fetching listings:", err);
    } finally {
      setIsLoading(false);
    }
  }, [categoryKey]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return { listings, isLoading };
};
