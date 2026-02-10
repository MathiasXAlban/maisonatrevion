import { useNavigate } from "react-router-dom";
import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import heroImage from "@/assets/featured-estate.jpg";

export const realEstateCountries = [
  { label: "France", value: "France", slug: "france" },
  { label: "United States", value: "United States", slug: "united-states" },
  { label: "United Kingdom", value: "United Kingdom", slug: "united-kingdom" },
  { label: "Italy", value: "Italy", slug: "italy" },
  { label: "Switzerland", value: "Switzerland", slug: "switzerland" },
  { label: "Spain", value: "Spain", slug: "spain" },
  { label: "Monaco", value: "Monaco", slug: "monaco" },
  { label: "Greece", value: "Greece", slug: "greece" },
  { label: "Portugal", value: "Portugal", slug: "portugal" },
  { label: "UAE", value: "UAE", slug: "uae" },
  { label: "Germany", value: "Germany", slug: "germany" },
  { label: "Austria", value: "Austria", slug: "austria" },
  { label: "Belgium", value: "Belgium", slug: "belgium" },
  { label: "Netherlands", value: "Netherlands", slug: "netherlands" },
  { label: "Luxembourg", value: "Luxembourg", slug: "luxembourg" },
  { label: "Sweden", value: "Sweden", slug: "sweden" },
  { label: "Norway", value: "Norway", slug: "norway" },
  { label: "Denmark", value: "Denmark", slug: "denmark" },
  { label: "Ireland", value: "Ireland", slug: "ireland" },
  { label: "Croatia", value: "Croatia", slug: "croatia" },
  { label: "Malta", value: "Malta", slug: "malta" },
  { label: "Saudi Arabia", value: "Saudi Arabia", slug: "saudi-arabia" },
  { label: "Qatar", value: "Qatar", slug: "qatar" },
  { label: "Bahrain", value: "Bahrain", slug: "bahrain" },
  { label: "Oman", value: "Oman", slug: "oman" },
  { label: "Singapore", value: "Singapore", slug: "singapore" },
  { label: "Hong Kong", value: "Hong Kong", slug: "hong-kong" },
  { label: "Japan", value: "Japan", slug: "japan" },
  { label: "Thailand", value: "Thailand", slug: "thailand" },
  { label: "Malaysia", value: "Malaysia", slug: "malaysia" },
  { label: "Indonesia", value: "Indonesia", slug: "indonesia" },
  { label: "Australia", value: "Australia", slug: "australia" },
  { label: "New Zealand", value: "New Zealand", slug: "new-zealand" },
  { label: "Canada", value: "Canada", slug: "canada" },
  { label: "Brazil", value: "Brazil", slug: "brazil" },
  { label: "Mexico", value: "Mexico", slug: "mexico" },
  { label: "Bahamas", value: "Bahamas", slug: "bahamas" },
  { label: "St. Barts", value: "St. Barts", slug: "st-barts" },
  { label: "Turks & Caicos", value: "Turks & Caicos", slug: "turks-caicos" },
  { label: "Cayman Islands", value: "Cayman Islands", slug: "cayman-islands" },
  { label: "Argentina", value: "Argentina", slug: "argentina" },
  { label: "South Africa", value: "South Africa", slug: "south-africa" },
  { label: "Morocco", value: "Morocco", slug: "morocco" },
];

const quickFilters = [
  ...realEstateCountries.map((c) => ({ label: c.label, value: c.value })),
  { label: "Others", value: "__others__" },
];

const filters = [
  { label: "Type", key: "type", options: ["Villa", "Penthouse", "Estate", "Chalet"] },
  { label: "Location", key: "location", options: realEstateCountries.map((c) => c.value) },
  { label: "Bedrooms", key: "bedrooms", options: ["1-3", "4-6", "6-10", "10+"] },
];

const RealEstate = () => {
  const navigate = useNavigate();
  const { listings } = useCategoryListings({ categoryKey: "real_estate" });

  const handleCountryClick = (value: string) => {
    const country = realEstateCountries.find((c) => c.value === value);
    if (country) {
      navigate(`/real-estate/${country.slug}`);
      return true;
    }
    return false;
  };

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
      onQuickFilterClick={handleCountryClick}
    />
  );
};

export default RealEstate;
