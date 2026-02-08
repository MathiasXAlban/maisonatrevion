import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import ListingCard from "./ListingCard";
import SectionHeader from "./SectionHeader";
import { Loader2 } from "lucide-react";

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
};

const FeaturedListings = () => {
  const { data: listings, isLoading } = useQuery({
    queryKey: ["featured-listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("is_featured", true)
        .in("status", ["approved", "active", "under_offer", "reserved", "sold"])
        .order("updated_at", { ascending: false })
        .limit(3);

      if (error) throw error;
      return data;
    },
  });

  // Don't render section if no featured listings
  if (!isLoading && (!listings || listings.length === 0)) return null;

  return (
    <section className="py-24 lg:py-32 bg-secondary/30">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="mb-16">
          <SectionHeader
            label="Featured"
            title="Editor's Selection"
            description="Handpicked by our curators, these exceptional offerings represent the pinnacle of their respective categories."
            align="left"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings?.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
              >
                <ListingCard
                  id={listing.id}
                  title={listing.title}
                  category={categoryLabels[listing.category] || listing.category}
                  price={
                    listing.price
                      ? new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: listing.currency || "USD",
                          maximumFractionDigits: 0,
                        }).format(listing.price)
                      : "Price on Request"
                  }
                  location={listing.location || undefined}
                  image={listing.images?.[0] || "/placeholder.svg"}
                  href={`/listing/${listing.id}`}
                  status={listing.status}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedListings;
