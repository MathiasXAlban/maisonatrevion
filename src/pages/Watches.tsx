import CategoryPageLayout, { CategoryListing } from "@/components/CategoryPageLayout";
import heroImage from "@/assets/featured-watch.jpg";

const quickFilters = [
  { label: "Rolex", value: "Rolex" },
  { label: "Patek Philippe", value: "Patek Philippe" },
  { label: "Audemars Piguet", value: "Audemars Piguet" },
  { label: "Richard Mille", value: "Richard Mille" },
  { label: "Vacheron Constantin", value: "Vacheron Constantin" },
  { label: "A. Lange & Söhne", value: "A. Lange & Söhne" },
  { label: "Cartier", value: "Cartier" },
  { label: "Omega", value: "Omega" },
  { label: "Jaeger-LeCoultre", value: "Jaeger-LeCoultre" },
  { label: "Breguet", value: "Breguet" },
  { label: "Others", value: "__others__" },
];

const listings: CategoryListing[] = [
  {
    id: "w-1",
    title: "Patek Philippe Nautilus 5711",
    category: "Timepieces",
    price: "CHF 145,000",
    priceValue: 145000,
    location: "Geneva, Switzerland",
    image: heroImage,
    href: "/listing/w-1",
    tags: ["Patek Philippe", "Steel", "Sport"],
  },
  {
    id: "w-2",
    title: "Audemars Piguet Royal Oak",
    category: "Timepieces",
    price: "CHF 85,000",
    priceValue: 85000,
    location: "Le Brassus, Switzerland",
    image: heroImage,
    href: "/listing/w-2",
    tags: ["Audemars Piguet", "Steel", "Sport"],
  },
  {
    id: "w-3",
    title: "Rolex Daytona Platinum",
    category: "Timepieces",
    price: "$75,000",
    priceValue: 75000,
    location: "New York, United States",
    image: heroImage,
    href: "/listing/w-3",
    tags: ["Rolex", "Platinum", "Chronograph"],
  },
  {
    id: "w-4",
    title: "A. Lange & Söhne Datograph",
    category: "Timepieces",
    price: "€92,000",
    priceValue: 92000,
    location: "Dresden, Germany",
    image: heroImage,
    href: "/listing/w-4",
    tags: ["A. Lange & Söhne", "Gold", "Chronograph"],
  },
  {
    id: "w-5",
    title: "Vacheron Constantin Overseas",
    category: "Timepieces",
    price: "CHF 58,000",
    priceValue: 58000,
    location: "Geneva, Switzerland",
    image: heroImage,
    href: "/listing/w-5",
    tags: ["Vacheron Constantin", "Steel", "Sport"],
  },
  {
    id: "w-6",
    title: "Richard Mille RM 11-03",
    category: "Timepieces",
    price: "$280,000",
    priceValue: 280000,
    location: "Dubai, UAE",
    image: heroImage,
    href: "/listing/w-6",
    tags: ["Richard Mille", "Titanium", "Chronograph"],
  },
];

const filters = [
  {
    label: "Brand",
    key: "brand",
    options: ["Patek Philippe", "Audemars Piguet", "Rolex", "A. Lange & Söhne", "Vacheron Constantin", "Richard Mille"],
  },
  {
    label: "Material",
    key: "material",
    options: ["Steel", "Gold", "Platinum", "Titanium"],
  },
  {
    label: "Type",
    key: "type",
    options: ["Sport", "Chronograph", "Dress", "Diver"],
  },
];

const Watches = () => (
  <CategoryPageLayout
    title="Timepieces"
    subtitle="Collection"
    description="Exceptional horological creations from the world's most revered maisons and independent artisans."
    listings={listings}
    filters={filters}
    heroImage={heroImage}
    quickFilters={quickFilters}
    quickFilterKey="brand"
  />
);

export default Watches;
