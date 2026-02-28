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

export const brandModels: Record<string, string[]> = {
  "Rolls-Royce": ["Phantom", "Ghost", "Wraith", "Dawn", "Cullinan", "Spectre (EV)"],
  "Ferrari": ["12 Cilindri", "488 GTB", "488 Pista", "F8 Tributo", "F8 Spider", "812 Superfast", "812 GTS", "812 Competizione", "812 Competizione A", "SF90 Stradale", "SF90 Spider", "Roma", "Portofino", "Portofino M", "Purosangue", "GTC4Lusso", "GTC4Lusso T", "Monza SP1", "Monza SP2", "LaFerrari", "LaFerrari Aperta", "F430", "F430 Spider", "599 GTB", "599 GTO", "575M Maranello", "California", "California T"],
  "Lamborghini": ["Aventador", "Aventador S", "Aventador SVJ", "Aventador Ultimae", "Huracán", "Huracán EVO", "Huracán EVO Spyder", "Huracán STO", "Urus", "Sián FKP 37", "Countach LPI 800-4", "Gallardo", "Murciélago"],
  "Porsche": ["911 Carrera", "911 Carrera S", "911 Carrera 4", "911 Carrera 4S", "911 Targa 4", "911 Targa 4S", "911 Turbo", "911 Turbo S", "911 GT3", "911 GT3 RS", "911 GT2 RS", "Panamera", "Panamera 4", "Panamera 4S", "Panamera GTS", "Panamera Turbo", "Cayenne", "Cayenne S", "Cayenne Turbo", "Cayenne Turbo GT", "Macan Turbo", "Taycan", "Taycan 4S", "Taycan Turbo", "Taycan Turbo S"],
  "Bentley": ["Continental GT", "Continental GT V8", "Continental GT Speed", "Flying Spur", "Flying Spur V8", "Flying Spur W12", "Bentayga", "Bentayga V8", "Bentayga Speed", "Mulsanne"],
  "Bugatti": ["Veyron", "Veyron Super Sport", "Chiron", "Chiron Sport", "Chiron Pur Sport", "Chiron Super Sport", "Divo", "Centodieci", "Bolide", "La Voiture Noire"],
  "McLaren": ["720S", "720S Spider", "765LT", "765LT Spider", "600LT", "600LT Spider", "Artura", "GT", "P1", "P1 GTR", "Senna", "Speedtail", "Elva", "570S", "570S Spider", "540C"],
  "Aston Martin": ["Vantage", "Vantage Roadster", "DB11", "DB11 Volante", "DBS Superleggera", "DBS Superleggera Volante", "DBX", "DBX707", "Valhalla", "Rapide S"],
  "Mercedes-Benz": ["C-Class (C63 AMG / C63 S AMG)", "E-Class (E53 AMG / E63 AMG)", "S-Class / S63 AMG / S65 AMG", "CLS-Class / CLS53 AMG", "GLA-Class / GLA45 AMG", "GLC-Class / GLC43 AMG / GLC63 AMG", "GLE-Class / GLE53 AMG / GLE63 AMG", "GLS-Class / GLS63 AMG", "G-Class / G63 AMG", "AMG GT / AMG GT C / AMG GT R / AMG GT Black Series", "EQS / EQE / EQC", "Maybach (S-Class / GLS)"],
  "BMW": ["M2 / M3 / M4 / M5 / M8 / Alpina B7", "7 Series", "8 Series / 8 Series Gran Coupe", "X5 M / X6 M / X7 (high trims)", "Z4 M", "i4 / iX / i7"],
  "Maserati": ["Ghibli / Ghibli Trofeo", "Quattroporte / Quattroporte Trofeo", "Levante / Levante Trofeo", "MC20"],
  "Pagani": ["Zonda", "Huayra"],
  "Koenigsegg": ["Jesko / Jesko Absolut", "Gemera", "Regera", "One:1"],
  "Maybach": ["S-Class", "GLS"],
  "Rimac": ["Nevera"],
  "Audi": ["R8", "A6 (high trims)", "A7 (high trims)", "A8", "Q7 (high trims)", "Q8", "e-tron GT", "RS Models (RS4, RS5, RS6, RS7, RS Q8)"],
  "Range Rover": ["Range Rover", "Range Rover Sport", "Range Rover Velar", "Range Rover Evoque (high trims)", "Defender (high trims only)"],
  "Lexus": ["LS", "LC / LC 500", "LX", "RC F", "ES (high trims / F Sport)", "RX (high trims / F Sport)"],
  "Jaguar": ["XJ", "F-Type / F-Type R", "F-Pace (high-performance trims)", "I-Pace"],
  "Alfa Romeo": ["Giulia Quadrifoglio", "Stelvio Quadrifoglio", "4C", "Tonale (high trims only)"],
  "Cadillac": ["CT4-V", "CT5-V / CT5-V Blackwing", "CT6 (high trims / V-Sport)", "Escalade", "XT5 / XT6 (high trims)", "Lyriq"],
};

export const tunerBrands: Record<string, string[]> = {
  "Mansory": ["Aston Martin", "Audi", "Bentley", "BMW", "Bugatti", "Cadillac", "Ferrari", "Ford", "Ineos", "Lamborghini", "Land Rover", "Lotus", "Maserati", "McLaren", "Mercedes-Benz", "Porsche", "Rolls-Royce", "Smart", "Tesla"],
  "Brabus": ["Mercedes-Benz", "Maybach", "Smart", "Bentley", "Lamborghini", "Porsche", "Rolls-Royce", "Range Rover"],
  "Novitec": ["Ferrari", "Lamborghini", "McLaren", "Maserati", "Rolls-Royce"],
};

const CarBrand = () => {
  const { brand: brandSlug } = useParams<{ brand: string }>();
  const { listings } = useCategoryListings({ categoryKey: "automobiles" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [rentalFilter, setRentalFilter] = useState<string | null>(null);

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
      const predefinedBrands = tunerBrands[brandName] || [];
      const brandCounts: Record<string, number> = {};
      predefinedBrands.forEach((b) => { brandCounts[b] = 0; });
      brandListings.forEach((l) => {
        l.tags?.forEach((tag) => {
          const matchedBrand = carBrands.find((b) => b.value === tag);
          if (matchedBrand) {
            brandCounts[tag] = (brandCounts[tag] || 0) + 1;
          }
        });
      });
      predefinedBrands.forEach((b) => {
        brandCounts[b] = brandListings.filter((l) => l.tags?.includes(b)).length;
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

    if (rentalFilter) {
      result = result.filter((l) => l.metadata?.listing_type === rentalFilter);
    }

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
  }, [brandListings, searchQuery, sortBy, activeModel, rentalFilter]);

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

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
          </div>
        </div>
      </section>

      {/* Rental Filter Chips */}
      <section className="bg-background border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-3">
          <div className="flex flex-wrap gap-2">
            {[{ label: "All", value: null }, { label: "For Sale", value: "For sale" }, { label: "For Rent", value: "For rent" }].map((f) => (
              <button
                key={f.label}
                onClick={() => setRentalFilter(f.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                  rentalFilter === f.value
                    ? "bg-foreground text-background border-foreground"
                    : "bg-secondary/50 text-foreground border-border/50 hover:bg-secondary hover:border-border"
                }`}
              >
                {f.label}
              </button>
            ))}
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
