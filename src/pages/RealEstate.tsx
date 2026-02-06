import CategoryPageLayout, { CategoryListing } from "@/components/CategoryPageLayout";
import heroImage from "@/assets/featured-estate.jpg";

const quickFilters = [
  { label: "France", value: "France" },
  { label: "United States", value: "United States" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "Italy", value: "Italy" },
  { label: "Switzerland", value: "Switzerland" },
  { label: "Spain", value: "Spain" },
  { label: "Monaco", value: "Monaco" },
  { label: "Greece", value: "Greece" },
  { label: "Portugal", value: "Portugal" },
  { label: "UAE", value: "UAE" },
  { label: "Others", value: "__others__" },
];

const listings: CategoryListing[] = [
  {
    id: "re-1",
    title: "Château de Lumière",
    category: "Real Estate",
    price: "€28,500,000",
    priceValue: 28500000,
    location: "Loire Valley, France",
    image: heroImage,
    href: "/listing/re-1",
    tags: ["Villa", "France", "10+"],
  },
  {
    id: "re-2",
    title: "Villa Serenità",
    category: "Real Estate",
    price: "€14,200,000",
    priceValue: 14200000,
    location: "Lake Como, Italy",
    image: heroImage,
    href: "/listing/re-2",
    tags: ["Villa", "Italy", "6-10"],
  },
  {
    id: "re-3",
    title: "Belgravia Penthouse",
    category: "Real Estate",
    price: "£18,750,000",
    priceValue: 18750000,
    location: "London, United Kingdom",
    image: heroImage,
    href: "/listing/re-3",
    tags: ["Penthouse", "United Kingdom", "4-6"],
  },
  {
    id: "re-4",
    title: "Malibu Oceanfront Estate",
    category: "Real Estate",
    price: "$42,000,000",
    priceValue: 42000000,
    location: "Malibu, California",
    image: heroImage,
    href: "/listing/re-4",
    tags: ["Estate", "United States", "10+"],
  },
  {
    id: "re-5",
    title: "Santorini Cliffside Retreat",
    category: "Real Estate",
    price: "€8,900,000",
    priceValue: 8900000,
    location: "Santorini, Greece",
    image: heroImage,
    href: "/listing/re-5",
    tags: ["Villa", "Greece", "4-6"],
  },
  {
    id: "re-6",
    title: "Alpine Chalet Blanc",
    category: "Real Estate",
    price: "CHF 22,000,000",
    priceValue: 22000000,
    location: "Gstaad, Switzerland",
    image: heroImage,
    href: "/listing/re-6",
    tags: ["Chalet", "Switzerland", "6-10"],
  },
];

const filters = [
  {
    label: "Type",
    key: "type",
    options: ["Villa", "Penthouse", "Estate", "Chalet"],
  },
  {
    label: "Location",
    key: "location",
    options: ["France", "Italy", "United Kingdom", "United States", "Greece", "Switzerland"],
  },
  {
    label: "Bedrooms",
    key: "bedrooms",
    options: ["1-3", "4-6", "6-10", "10+"],
  },
];

const RealEstate = () => (
  <CategoryPageLayout
    title="Real Estate"
    subtitle="Collection"
    description="Distinguished estates, private villas, and architectural masterpieces across the world's most coveted locations."
    listings={listings}
    filters={filters}
    heroImage={heroImage}
    quickFilters={quickFilters}
    quickFilterKey="location"
  />
);

export default RealEstate;
