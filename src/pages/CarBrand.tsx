import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import { carBrands, carTuners } from "@/pages/Cars";

// Models per brand – will be populated by the user in the next chat
export const brandModels: Record<string, string[]> = {};

const CarBrand = () => {
  const { brand: brandSlug } = useParams<{ brand: string }>();
  const { listings } = useCategoryListings({ categoryKey: "automobiles" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [activeModel, setActiveModel] = useState<string | null>(null);

  // Resolve brand/tuner from slug
  const brandEntry = carBrands.find((b) => b.slug === brandSlug);
  const tunerEntry = carTuners.find((t) => t.slug === brandSlug);
  const entry = brandEntry || tunerEntry;
  const brandName = entry?.value || brandSlug || "";
  const isTuner = !!tunerEntry;

  // Filter listings by brand tag
  const brandListings = useMemo(() => {
    return listings.filter((l) => l.tags?.includes(brandName));
  }, [listings, brandName]);

  // For tuners: show brands in sidebar. For brands: show models.
  const sidebarItems = useMemo(() => {
    if (isTuner) {
      // Count which brands appear in this tuner's listings
      const brandCounts: Record<string, number> = {};
      brandListings.forEach((l) => {
        l.tags?.forEach((tag) => {
          const matchedBrand = carBrands.find((b) => b.value === tag);
          if (matchedBrand) {
            brandCounts[tag] = (brandCounts[tag] || 0) + 1;
          }
        });
      });
      return Object.entries(brandCounts).sort(([a], [b]) => a.localeCompare(b));
    } else {
      // Count models for this brand
      const predefined = brandModels[brandName] || [];
      const modelCounts: Record<string, number> = {};

      predefined.forEach((m) => {
        modelCounts[m] = 0;
      });

      brandListings.forEach((l) => {
        l.tags?.forEach((tag) => {
          if (tag !== brandName && !carBrands.some((b) => b.value === tag) && !carTuners.some((t) => t.value === tag)) {
            modelCounts[tag] = (modelCounts[tag] || 0) + 1;
          }
        });
      });

      predefined.forEach((m) => {
        modelCounts[m] = brandListings.filter((l) => l.tags?.includes(m)).length;
      });

      return Object.entries(modelCounts).sort(([a], [b]) => a.localeCompare(b));
    }
  }, [brandListings, brandName, isTuner]);

  // Apply search + model filter + sort
  const filteredListings = useMemo(() => {
    let result = [...brandListings];

    if (activeModel) {
      result = result.filter((l) => l.tags?.includes(activeModel));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.priceValue - b.priceValue);
        break;
      case "price-desc":
        result.sort((a, b) => b.priceValue - a.priceValue);
        break;
      case "alpha":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return result;
  }, [brandListings, searchQuery, sortBy, activeModel]);

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero */}
      <section className="bg-muted/30 border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-12 lg:py-16">
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Automobiles
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
              {isTuner ? "Tuner" : "Brand"}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4">
              {brandName}
            </h1>
            <p className="text-muted-foreground max-w-xl text-sm md:text-base">
              {brandListings.length} {brandListings.length === 1 ? "listing" : "listings"} available
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="sticky top-20 z-40 bg-background/95 backdrop-blur-md border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${brandName} listings...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 h-10"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48 bg-secondary/50 border-border/50 h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="alpha">A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 lg:py-16 bg-background">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Models Sidebar */}
            <aside className="lg:w-64 shrink-0">
              <h2 className="font-serif text-lg mb-4">{isTuner ? "Brands" : "Models"}</h2>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveModel(null)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                    activeModel === null
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <span>{isTuner ? "All Brands" : "All Models"}</span>
                  <span className="text-xs opacity-70">{brandListings.length}</span>
                </button>
                {sidebarItems.map(([item, count]) => (
                  <button
                    key={item}
                    onClick={() => setActiveModel(activeModel === item ? null : item)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                      activeModel === item
                        ? "bg-foreground text-background font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    <span>{item}</span>
                    <span className="text-xs opacity-70">{count}</span>
                  </button>
                ))}
                {sidebarItems.length === 0 && (
                  <p className="text-xs text-muted-foreground px-3 py-2">
                    No {isTuner ? "brands" : "models"} found yet.
                  </p>
                )}
              </nav>
            </aside>

            {/* Listings Grid */}
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-8">
                {filteredListings.length} {filteredListings.length === 1 ? "listing" : "listings"} found
              </p>

              {filteredListings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {filteredListings.map((listing, index) => (
                    <motion.div
                      key={listing.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                    >
                      <ListingCard {...listing} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24">
                  <p className="font-serif text-2xl text-muted-foreground mb-3">
                    No listings found
                  </p>
                  <p className="text-sm text-muted-foreground mb-6">
                    There are currently no {brandName} listings available.
                  </p>
                  <Button variant="outline" asChild>
                    <Link to="/cars">Browse all automobiles</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CarBrand;
