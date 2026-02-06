import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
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

const filters = [
  { label: "Brand", key: "brand", options: ["Patek Philippe", "Audemars Piguet", "Rolex", "A. Lange & Söhne", "Vacheron Constantin", "Richard Mille"] },
  { label: "Material", key: "material", options: ["Steel", "Gold", "Platinum", "Titanium"] },
  { label: "Type", key: "type", options: ["Sport", "Chronograph", "Dress", "Diver"] },
];

const Watches = () => {
  const { listings } = useCategoryListings({ categoryKey: "timepieces" });

  return (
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
};

export default Watches;
