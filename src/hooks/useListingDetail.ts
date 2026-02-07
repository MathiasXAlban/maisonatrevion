import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

interface ListingDetail extends Tables<"listings"> {
  seller?: {
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
  };
}

export const useListingDetail = (id: string | undefined) => {
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetch = async () => {
      setIsLoading(true);
      setError(null);

      const { data, error: err } = await supabase
        .from("listings")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (err) {
        setError("Failed to load listing.");
        setIsLoading(false);
        return;
      }

      if (!data) {
        setError("Listing not found.");
        setIsLoading(false);
        return;
      }

      // Fetch seller profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url, created_at")
        .eq("id", data.user_id)
        .maybeSingle();

      setListing({ ...data, seller: profile || undefined });
      setIsLoading(false);
    };

    fetch();
  }, [id]);

  return { listing, isLoading, error };
};
