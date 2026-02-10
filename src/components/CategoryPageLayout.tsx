import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X, MapPin } from "lucide-react";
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

export interface CategoryListing {
  id: string;
  title: string;
  category: string;
  price: string;
  priceValue: number;
  location: string;
  image: string;
  href: string;
  tags?: string[];
  status?: string;
}

interface FilterConfig {
  label: string;
  key: string;
  options: string[];
}

interface QuickFilter {
  label: string;
  value: string;
}

interface CategoryPageLayoutProps {
  title: string;
  subtitle: string;
  description: string;
  listings: CategoryListing[];
  filters: FilterConfig[];
  heroImage: string;
  sortOptions?: { label: string; value: string }[];
  quickFilters?: QuickFilter[];
  quickFilterKey?: string;
  onQuickFilterClick?: (value: string) => boolean;
}

const defaultSortOptions = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "A–Z", value: "alpha" },
];

const CategoryPageLayout = ({
  title,
  subtitle,
  description,
  listings,
  filters,
  heroImage,
  sortOptions = defaultSortOptions,
  quickFilters = [],
  quickFilterKey = "",
  onQuickFilterClick,
}: CategoryPageLayoutProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length;

  const filteredListings = useMemo(() => {
    let result = [...listings];

    // Quick filter
    if (activeQuickFilter) {
      if (activeQuickFilter === "__others__") {
        const knownValues = quickFilters
          .filter((f) => f.value !== "__others__")
          .map((f) => f.value);
        result = result.filter(
          (l) => !l.tags?.some((t) => knownValues.includes(t))
        );
      } else {
        result = result.filter((l) => l.tags?.includes(activeQuickFilter));
      }
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Filters
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value) {
        result = result.filter((l) => l.tags?.includes(value));
      }
    });

    // Sort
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
      default:
        break;
    }

    return result;
  }, [listings, searchQuery, sortBy, activeFilters, activeQuickFilter, quickFilters]);

  const clearFilters = () => {
    setActiveFilters({});
    setSearchQuery("");
    setActiveQuickFilter(null);
  };

  const handleQuickFilter = (value: string) => {
    if (onQuickFilterClick && onQuickFilterClick(value)) return;
    setActiveQuickFilter((prev) => (prev === value ? null : value));
  };

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Banner */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt={title}
            className="w-full h-full object-cover object-center"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative container mx-auto px-6 lg:px-12 pb-12 lg:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs uppercase tracking-wider text-luxury-ivory/60 mb-3">
              {subtitle}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-luxury-ivory mb-4">
              {title}
            </h1>
            <p className="text-luxury-ivory/70 max-w-xl text-sm md:text-base leading-relaxed">
              {description}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick Filter Chips */}
      {quickFilters.length > 0 && (
        <section className="bg-background border-b border-border/30">
          <div className="container mx-auto px-6 lg:px-12 py-4">
            <div className="flex flex-wrap gap-2">
              {quickFilters.map((qf) => (
                <button
                  key={qf.value}
                  onClick={() => handleQuickFilter(qf.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                    activeQuickFilter === qf.value
                      ? "bg-foreground text-background border-foreground"
                      : "bg-secondary/50 text-foreground border-border/50 hover:bg-secondary hover:border-border"
                  }`}
                >
                  {qf.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Bar */}
      <section className="sticky top-20 z-40 bg-background/95 backdrop-blur-md border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 h-10"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48 bg-secondary/50 border-border/50 h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              size="default"
              onClick={() => setShowFilters(!showFilters)}
              className="relative h-10"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4 pb-2 flex flex-wrap items-center gap-3"
            >
              {filters.map((filter) => (
                <Select
                  key={filter.key}
                  value={activeFilters[filter.key] || ""}
                  onValueChange={(val) =>
                    setActiveFilters((prev) => ({
                      ...prev,
                      [filter.key]: val === "all" ? "" : val,
                    }))
                  }
                >
                  <SelectTrigger className="w-40 bg-secondary/50 border-border/50 h-9 text-sm">
                    <SelectValue placeholder={filter.label} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All {filter.label}</SelectItem>
                    {filter.options.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}

              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3 mr-1" />
                  Clear all
                </Button>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="py-12 lg:py-16 bg-background">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Results count */}
          <p className="text-sm text-muted-foreground mb-8">
            {filteredListings.length} {filteredListings.length === 1 ? "listing" : "listings"} found
          </p>

          {filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                Try adjusting your search or filters.
              </p>
              <Button variant="outline" onClick={clearFilters}>
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CategoryPageLayout;
