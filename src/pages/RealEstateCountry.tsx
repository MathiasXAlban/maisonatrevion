import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import { realEstateCountries } from "@/pages/RealEstate";

export const countryFilters: Record<string, string[]> = {
  France: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Nouvelle-Aquitaine", "Occitanie", "Auvergne-Rhône-Alpes", "Brittany", "Normandy", "Corsica", "Grand Est", "Pays de la Loire"],
  "United States": ["California", "New York", "Florida", "Texas", "Colorado", "Hawaii", "Massachusetts", "Connecticut", "New Jersey", "Illinois", "Montana", "Wyoming", "Arizona", "Nevada", "Georgia", "Virginia", "Washington", "Oregon"],
  "United Kingdom": ["London", "South East", "South West", "East of England", "West Midlands", "North West", "Yorkshire", "Scotland", "Wales", "Northern Ireland", "Cotswolds", "Home Counties"],
  Italy: ["Tuscany", "Lombardy", "Lazio", "Veneto", "Sardinia", "Sicily", "Liguria", "Piedmont", "Campania", "Umbria", "Puglia", "Amalfi Coast", "Lake Como"],
  Switzerland: ["Zurich", "Geneva", "Vaud", "Bern", "Valais", "Ticino", "Basel", "Lucerne", "Graubünden", "Zug", "St. Gallen"],
  Spain: ["Andalusia", "Catalonia", "Madrid", "Balearic Islands", "Valencia", "Basque Country", "Galicia", "Canary Islands", "Murcia", "Asturias", "Navarra"],
  Monaco: [],
  Greece: ["Attica", "Crete", "Cyclades", "Dodecanese", "Ionian Islands", "Peloponnese", "Thessaloniki", "Mykonos", "Santorini", "Corfu", "Rhodes"],
  Portugal: ["Lisbon", "Algarve", "Porto", "Madeira", "Azores", "Alentejo", "Silver Coast", "Cascais", "Sintra"],
  UAE: ["Dubai", "Abu Dhabi", "Sharjah", "Ras Al Khaimah", "Ajman", "Fujairah", "Umm Al Quwain"],
  Germany: ["Bavaria", "Berlin", "Hamburg", "Hesse", "Baden-Württemberg", "North Rhine-Westphalia", "Saxony", "Lower Saxony", "Schleswig-Holstein", "Brandenburg"],
  Austria: ["Vienna", "Tyrol", "Salzburg", "Styria", "Carinthia", "Upper Austria", "Lower Austria", "Vorarlberg", "Burgenland"],
  Belgium: ["Flanders", "Wallonia", "Brussels"],
  Netherlands: ["North Holland", "South Holland", "Utrecht", "North Brabant", "Gelderland", "Limburg", "Overijssel", "Friesland", "Zeeland", "Groningen"],
  Luxembourg: [],
  Sweden: ["Stockholm", "Västra Götaland", "Skåne", "Uppsala", "Gothenburg", "Halland", "Norrbotten", "Jämtland"],
  Norway: ["Oslo", "Vestland", "Rogaland", "Trøndelag", "Nordland", "Viken", "Troms og Finnmark", "Agder"],
  Denmark: ["Capital Region", "Central Denmark", "North Denmark", "Southern Denmark", "Zealand"],
  Ireland: ["Dublin", "Cork", "Galway", "Kerry", "Wicklow", "Kildare", "Limerick", "Clare", "Donegal", "Mayo"],
  Croatia: ["Istria", "Split-Dalmatia", "Dubrovnik-Neretva", "Primorje-Gorski Kotar", "Zagreb", "Zadar", "Šibenik-Knin"],
  Malta: [],
  "Saudi Arabia": ["Riyadh", "Jeddah", "Eastern Province", "Mecca", "Medina", "NEOM", "Al Ula"],
  Qatar: ["Doha", "The Pearl", "Lusail", "West Bay", "Al Wakrah"],
  Singapore: [],
  Japan: ["Tokyo", "Osaka", "Kyoto", "Hokkaido", "Okinawa", "Kanagawa", "Hyogo", "Fukuoka", "Nagano", "Aichi"],
  Thailand: ["Bangkok", "Phuket", "Chiang Mai", "Koh Samui", "Pattaya", "Hua Hin", "Krabi"],
  Malaysia: ["Kuala Lumpur", "Penang", "Johor", "Sabah", "Sarawak", "Selangor", "Langkawi", "Malacca"],
  Indonesia: ["Bali", "Jakarta", "Lombok", "Yogyakarta", "Java", "Sumatra", "Sulawesi"],
  Australia: ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania", "ACT", "Northern Territory"],
  "New Zealand": ["Auckland", "Canterbury", "Wellington", "Otago", "Bay of Plenty", "Waikato", "Queenstown-Lakes", "Hawke's Bay"],
  Canada: ["Ontario", "British Columbia", "Quebec", "Alberta", "Manitoba", "Saskatchewan", "Nova Scotia", "New Brunswick", "Prince Edward Island"],
  Brazil: ["São Paulo", "Rio de Janeiro", "Bahia", "Minas Gerais", "Santa Catarina", "Paraná", "Rio Grande do Sul", "Ceará"],
  Mexico: ["Mexico City", "Quintana Roo", "Jalisco", "Baja California Sur", "Nuevo León", "Yucatán", "Nayarit", "Oaxaca"],
  Bahamas: ["Nassau", "Paradise Island", "Exuma", "Harbour Island", "Eleuthera", "Abaco"],
  "Cayman Islands": ["Grand Cayman", "Seven Mile Beach", "Cayman Brac", "Little Cayman"],
  Argentina: ["Buenos Aires", "Mendoza", "Patagonia", "Córdoba", "Salta", "Bariloche", "Tierra del Fuego"],
  "South Africa": ["Western Cape", "Gauteng", "KwaZulu-Natal", "Eastern Cape", "Free State", "Limpopo", "Mpumalanga", "North West", "Northern Cape"],
  Morocco: ["Marrakech-Safi", "Casablanca-Settat", "Rabat-Salé-Kénitra", "Tangier-Tétouan-Al Hoceima", "Fès-Meknès", "Souss-Massa", "Drâa-Tafilalet"],
};

const RealEstateCountry = () => {
  const { country: countrySlug } = useParams<{ country: string }>();
  const { listings } = useCategoryListings({ categoryKey: "real_estate" });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const countryEntry = realEstateCountries.find((c) => c.slug === countrySlug);
  const countryName = countryEntry?.value || countrySlug || "";

  const countryListings = useMemo(() => {
    return listings.filter((l) => l.tags?.includes(countryName));
  }, [listings, countryName]);

  // Sidebar: predefined filters + dynamically discovered from tags
  const sidebarItems = useMemo(() => {
    const predefined = countryFilters[countryName] || [];
    const filterCounts: Record<string, number> = {};

    predefined.forEach((f) => { filterCounts[f] = 0; });

    countryListings.forEach((l) => {
      l.tags?.forEach((tag) => {
        if (tag !== countryName && !realEstateCountries.some((c) => c.value === tag)) {
          filterCounts[tag] = (filterCounts[tag] || 0) + 1;
        }
      });
    });

    predefined.forEach((f) => {
      filterCounts[f] = countryListings.filter((l) => l.tags?.includes(f)).length;
    });

    return Object.entries(filterCounts).sort(([a], [b]) => a.localeCompare(b));
  }, [countryListings, countryName]);

  const filteredListings = useMemo(() => {
    let result = [...countryListings];

    if (activeFilter) {
      result = result.filter((l) => l.tags?.includes(activeFilter));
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

    return result;
  }, [countryListings, searchQuery, activeFilter]);

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

      <section className="bg-muted/30 border-b border-border/30">
        <div className="container mx-auto px-6 lg:px-12 py-12 lg:py-16">
          <Link
            to="/real-estate"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Real Estate
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Country</p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4">{countryName}</h1>
            <p className="text-muted-foreground max-w-xl text-sm md:text-base">
              {countryListings.length} {countryListings.length === 1 ? "listing" : "listings"} available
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
                placeholder={`Search ${countryName} listings...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 h-10"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-background">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row gap-10">
            <aside className="lg:w-64 shrink-0">
              <h2 className="font-serif text-lg mb-4">Filters</h2>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveFilter(null)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                    activeFilter === null
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <span>All Listings</span>
                  <span className="text-xs opacity-70">{countryListings.length}</span>
                </button>
                {sidebarItems.map(([item, count]) => (
                  <button
                    key={item}
                    onClick={() => setActiveFilter(activeFilter === item ? null : item)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                      activeFilter === item
                        ? "bg-foreground text-background font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    <span>{item}</span>
                    <span className="text-xs opacity-70">{count}</span>
                  </button>
                ))}
                {sidebarItems.length === 0 && (
                  <p className="text-xs text-muted-foreground px-3 py-2">No filters available yet.</p>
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
                    There are currently no listings available in {countryName}.
                  </p>
                  <Button variant="outline" asChild>
                    <Link to="/real-estate">Browse all real estate</Link>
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

export default RealEstateCountry;
