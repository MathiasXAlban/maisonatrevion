import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface FavoriteListing {
  id: string;
  title: string;
  category: string;
  price: number | null;
  currency: string | null;
  images: string[] | null;
  location: string | null;
}

export const useFavorites = () => {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteListings, setFavoriteListings] = useState<FavoriteListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteIds(new Set());
      setFavoriteListings([]);
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await supabase
        .from("favorites")
        .select("listing_id")
        .eq("user_id", user.id);

      const ids = new Set((data || []).map((f) => f.listing_id));
      setFavoriteIds(ids);

      if (ids.size > 0) {
        const { data: listings } = await supabase
          .from("listings")
          .select("id, title, category, price, currency, images, location")
          .in("id", Array.from(ids))
          .in("status", ["approved", "active", "under_offer", "reserved", "sold"]);

        setFavoriteListings(listings || []);
      } else {
        setFavoriteListings([]);
      }
    } catch (err) {
      console.error("Error fetching favorites:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = useCallback(
    async (listingId: string) => {
      if (!user) return false;

      const isFav = favoriteIds.has(listingId);

      if (isFav) {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(listingId);
          return next;
        });
        setFavoriteListings((prev) => prev.filter((l) => l.id !== listingId));

        await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listingId);
      } else {
        setFavoriteIds((prev) => new Set(prev).add(listingId));

        await supabase
          .from("favorites")
          .insert({ user_id: user.id, listing_id: listingId });

        // Fetch the listing details for the dropdown
        const { data } = await supabase
          .from("listings")
          .select("id, title, category, price, currency, images, location")
          .eq("id", listingId)
          .maybeSingle();

        if (data) {
          setFavoriteListings((prev) => [...prev, data]);
        }
      }

      return !isFav;
    },
    [user, favoriteIds]
  );

  const isFavorited = useCallback(
    (listingId: string) => favoriteIds.has(listingId),
    [favoriteIds]
  );

  return { favoriteIds, favoriteListings, isLoading, toggleFavorite, isFavorited };
};
