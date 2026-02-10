import { useNavigate } from "react-router-dom";
import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import heroImage from "@/assets/featured-watch.jpg";

export const watchBrands = [
  { label: "Rolex", value: "Rolex", slug: "rolex" },
  { label: "Patek Philippe", value: "Patek Philippe", slug: "patek-philippe" },
  { label: "Audemars Piguet", value: "Audemars Piguet", slug: "audemars-piguet" },
  { label: "Richard Mille", value: "Richard Mille", slug: "richard-mille" },
  { label: "Vacheron Constantin", value: "Vacheron Constantin", slug: "vacheron-constantin" },
  { label: "A. Lange & Söhne", value: "A. Lange & Söhne", slug: "a-lange-sohne" },
  { label: "Cartier", value: "Cartier", slug: "cartier" },
  { label: "Omega", value: "Omega", slug: "omega" },
  { label: "Jaeger-LeCoultre", value: "Jaeger-LeCoultre", slug: "jaeger-lecoultre" },
  { label: "Breguet", value: "Breguet", slug: "breguet" },
  { label: "Hublot", value: "Hublot", slug: "hublot" },
  { label: "Panerai", value: "Panerai", slug: "panerai" },
  { label: "Blancpain", value: "Blancpain", slug: "blancpain" },
  { label: "Girard-Perregaux", value: "Girard-Perregaux", slug: "girard-perregaux" },
  { label: "Ulysse Nardin", value: "Ulysse Nardin", slug: "ulysse-nardin" },
  { label: "Bvlgari", value: "Bvlgari", slug: "bvlgari" },
  { label: "Arnold & Son", value: "Arnold & Son", slug: "arnold-son" },
  { label: "F.P. Journe", value: "F.P. Journe", slug: "fp-journe" },
  { label: "MB&F", value: "MB&F", slug: "mbf" },
  { label: "Greubel Forsey", value: "Greubel Forsey", slug: "greubel-forsey" },
  { label: "Christophe Claret", value: "Christophe Claret", slug: "christophe-claret" },
  { label: "De Bethune", value: "De Bethune", slug: "de-bethune" },
  { label: "Parmigiani Fleurier", value: "Parmigiani Fleurier", slug: "parmigiani-fleurier" },
];

const quickFilters = [
  ...watchBrands.map((b) => ({ label: b.label, value: b.value })),
  { label: "Others", value: "__others__" },
];

const filters = [
  { label: "Brand", key: "brand", options: watchBrands.map((b) => b.value) },
  { label: "Material", key: "material", options: ["Steel", "Gold", "Platinum", "Titanium"] },
  { label: "Type", key: "type", options: ["Sport", "Chronograph", "Dress", "Diver"] },
];

const Watches = () => {
  const navigate = useNavigate();
  const { listings } = useCategoryListings({ categoryKey: "timepieces" });

  const handleBrandClick = (value: string) => {
    const brand = watchBrands.find((b) => b.value === value);
    if (brand) {
      navigate(`/watches/${brand.slug}`);
      return true;
    }
    return false;
  };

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
      onQuickFilterClick={handleBrandClick}
    />
  );
};

export default Watches;
