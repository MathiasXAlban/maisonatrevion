import { useNavigate } from "react-router-dom";
import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import heroImage from "@/assets/category-car.jpg";

export const carBrands = [
  { label: "Rolls-Royce", value: "Rolls-Royce", slug: "rolls-royce" },
  { label: "Ferrari", value: "Ferrari", slug: "ferrari" },
  { label: "Lamborghini", value: "Lamborghini", slug: "lamborghini" },
  { label: "Porsche", value: "Porsche", slug: "porsche" },
  { label: "Bentley", value: "Bentley", slug: "bentley" },
  { label: "Bugatti", value: "Bugatti", slug: "bugatti" },
  { label: "McLaren", value: "McLaren", slug: "mclaren" },
  { label: "Aston Martin", value: "Aston Martin", slug: "aston-martin" },
  { label: "Mercedes-Benz", value: "Mercedes-Benz", slug: "mercedes-benz" },
  { label: "BMW", value: "BMW", slug: "bmw" },
  { label: "Maserati", value: "Maserati", slug: "maserati" },
  { label: "Pagani", value: "Pagani", slug: "pagani" },
  { label: "Koenigsegg", value: "Koenigsegg", slug: "koenigsegg" },
  { label: "Maybach", value: "Maybach", slug: "maybach" },
  { label: "Rimac", value: "Rimac", slug: "rimac" },
  { label: "Audi", value: "Audi", slug: "audi" },
  { label: "Range Rover", value: "Range Rover", slug: "range-rover" },
  { label: "Lexus", value: "Lexus", slug: "lexus" },
  { label: "Jaguar", value: "Jaguar", slug: "jaguar" },
  { label: "Alfa Romeo", value: "Alfa Romeo", slug: "alfa-romeo" },
  { label: "Cadillac", value: "Cadillac", slug: "cadillac" },
];

export const carTuners = [
  { label: "Mansory", value: "Mansory", slug: "mansory" },
  { label: "Brabus", value: "Brabus", slug: "brabus" },
  { label: "Novitec", value: "Novitec", slug: "novitec" },
];

const quickFilters = [
  { label: "For Sale", value: "For sale" },
  { label: "For Rent", value: "For rent" },
  ...carBrands.map((b) => ({ label: b.label, value: b.value })),
  ...carTuners.map((t) => ({ label: t.label, value: t.value })),
  { label: "Others", value: "__others__" },
];

const filters = [
  { label: "Make", key: "make", options: carBrands.map((b) => b.value) },
  { label: "Tuner", key: "tuner", options: carTuners.map((t) => t.value) },
  { label: "Era", key: "era", options: ["Classic", "Modern"] },
  { label: "Body Style", key: "body", options: ["Coupe", "Sports Car", "Grand Tourer", "Convertible"] },
];

const Cars = () => {
  const navigate = useNavigate();
  const { listings } = useCategoryListings({ categoryKey: "automobiles" });

  const handleBrandClick = (value: string) => {
    const brand = carBrands.find((b) => b.value === value);
    const tuner = carTuners.find((t) => t.value === value);
    const slug = brand?.slug || tuner?.slug;
    if (slug) {
      navigate(`/cars/${slug}`);
      return true; // signal to prevent default quick-filter toggle
    }
    return false;
  };

  return (
    <CategoryPageLayout
      title="Automobiles"
      subtitle="Collection"
      description="Rare classics, limited editions, and bespoke vehicles representing the pinnacle of automotive excellence."
      listings={listings}
      filters={filters}
      heroImage={heroImage}
      quickFilters={quickFilters}
      quickFilterKey="make"
      onQuickFilterClick={handleBrandClick}
    />
  );
};

export default Cars;
