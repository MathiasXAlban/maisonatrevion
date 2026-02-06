import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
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

const filters = [
  { label: "Type", key: "type", options: ["Villa", "Penthouse", "Estate", "Chalet"] },
  { label: "Location", key: "location", options: ["France", "Italy", "United Kingdom", "United States", "Greece", "Switzerland"] },
  { label: "Bedrooms", key: "bedrooms", options: ["1-3", "4-6", "6-10", "10+"] },
];

const RealEstate = () => {
  const { listings } = useCategoryListings({ categoryKey: "real_estate" });

  return (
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
};

export default RealEstate;
