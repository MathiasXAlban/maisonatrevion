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
import { watchBrands } from "@/pages/Watches";

export const watchBrandModels: Record<string, string[]> = {
  "Rolex": ["Submariner", "Daytona", "GMT‑Master II", "Datejust", "Day‑Date (President)", "Oyster Perpetual", "Explorer / Explorer II", "Sea‑Dweller / Deepsea", "Yacht‑Master / Yacht‑Master II", "Sky‑Dweller", "Milgauss", "Air‑King", "Cellini"],
  "Patek Philippe": ["Nautilus", "Aquanaut", "Calatrava", "Gondolo", "Twenty~4", "Grand Complications", "World Time", "Chronograph Complications"],
  "Audemars Piguet": ["Royal Oak", "Royal Oak Offshore", "Royal Oak Chronograph", "Royal Oak Perpetual Calendar", "Royal Oak Concept", "Code 11.59"],
  "Richard Mille": ["RM 001 / RM 002", "RM 011", "RM 035", "RM 055", "RM 07", "RM 027 (Nadal)", "RM 65 / RM 72 (chronograph)"],
  "Vacheron Constantin": ["Overseas", "Patrimony", "Traditionnelle", "Fiftysix", "Historiques", "Malte", "Les Cabinotiers"],
  "A. Lange & Söhne": ["Lange 1", "Datograph", "Zeitwerk", "Saxonia", "1815", "Richard Lange", "Triple Split"],
  "Cartier": ["Santos de Cartier", "Tank (Louis, Française, Américaine)", "Ballon Bleu", "Panthère de Cartier", "Calibre de Cartier", "Pasha de Cartier", "Roadster"],
  "Omega": ["Speedmaster (Moonwatch)", "Seamaster (Diver 300M, Planet Ocean)", "Constellation", "De Ville", "Aqua Terra"],
  "Jaeger-LeCoultre": ["Reverso", "Master Control (incl. Master Ultra Thin)", "Polaris", "Rendez‑Vous", "Duometre", "Atmos (desk clock)"],
  "Breguet": ["Classique", "Marine", "Tradition", "Heritage", "Reine de Naples"],
  "Hublot": ["Big Bang", "Classic Fusion", "Spirit of Big Bang", "MP Series"],
  "Panerai": ["Luminor", "Radiomir", "Submersible"],
  "Blancpain": ["Fifty Fathoms", "Villeret", "Bathyscaphe"],
  "Girard-Perregaux": ["Laureato", "Bridges / Neo-Bridges", "1966 Collection"],
  "Ulysse Nardin": ["Marine", "Freak", "Diver", "Executive"],
  "Bvlgari": ["Octo Finissimo", "Serpenti", "Diagono"],
  "Arnold & Son": ["Time Pyramid", "HMS1", "Nebula"],
  "F.P. Journe": ["Chronomètre Bleu", "Octa", "Resonance", "Élégante"],
  "MB&F": ["Horological Machines (HM Series)", "Legacy Machines (LM Series)"],
  "Greubel Forsey": ["Tourbillon 24 Secondes", "GMT", "Double Tourbillon 30°", "Quadruple Tourbillon"],
  "Christophe Claret": ["Maestro", "Margot", "X-TREM", "Blackjack"],
  "De Bethune": ["DB25", "DB28", "DB Kind of Magic", "Dream Watch"],
  "Parmigiani Fleurier": ["Tonda", "Toric", "Bugatti Type 370", "Kalpa"],
};

const WatchBrand = () => {
  const { brand: brandSlug } = useParams<{ brand: string }>();
  const { listings } = useCategoryListings({ categoryKey: "timepieces" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [activeModel, setActiveModel] = useState<string | null>(null);

  const brandEntry = watchBrands.find((b) => b.slug === brandSlug);
  const brandName = brandEntry?.value || brandSlug || "";

  const brandListings = useMemo(() => {
    return listings.filter((l) => l.tags?.includes(brandName));
  }, [listings, brandName]);

  const sidebarItems = useMemo(() => {
    const predefined = watchBrandModels[brandName] || [];
    const modelCounts: Record<string, number> = {};

    predefined.forEach((m) => { modelCounts[m] = 0; });

    brandListings.forEach((l) => {
      l.tags?.forEach((tag) => {
        if (tag !== brandName && !watchBrands.some((b) => b.value === tag)) {
          modelCounts[tag] = (modelCounts[tag] || 0) + 1;
        }
      });
    });

    predefined.forEach((m) => {
      modelCounts[m] = brandListings.filter((l) => l.tags?.includes(m)).length;
    });

    return Object.entries(modelCounts).sort(([a], [b]) => a.localeCompare(b));
  }, [brandListings, brandName]);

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
      <Navigation variant="solid" />

      <section className="bg-muted/30 border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-12 lg:py-16">
          <Link
            to="/watches"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Timepieces
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Brand</p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4">{brandName}</h1>
            <p className="text-muted-foreground max-w-xl text-sm md:text-base">
              {brandListings.length} {brandListings.length === 1 ? "listing" : "listings"} available
            </p>
          </motion.div>
        </div>
      </section>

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

      <section className="py-12 lg:py-16 bg-background">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row gap-10">
            <aside className="lg:w-64 shrink-0">
              <h2 className="font-serif text-lg mb-4">Models</h2>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveModel(null)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                    activeModel === null
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <span>All Models</span>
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
                  <p className="text-xs text-muted-foreground px-3 py-2">No models found yet.</p>
                )}
              </nav>
            </aside>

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
                  <p className="font-serif text-2xl text-muted-foreground mb-3">No listings found</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    There are currently no {brandName} listings available.
                  </p>
                  <Button variant="outline" asChild>
                    <Link to="/watches">Browse all timepieces</Link>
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

export default WatchBrand;
