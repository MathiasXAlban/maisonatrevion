import CategoryPageLayout from "@/components/CategoryPageLayout";
import { useCategoryListings } from "@/hooks/useCategoryListings";
import heroImage from "@/assets/featured-car.jpg";

const quickFilters = [
  { label: "Rolls-Royce", value: "Rolls-Royce" },
  { label: "Ferrari", value: "Ferrari" },
  { label: "Lamborghini", value: "Lamborghini" },
  { label: "Porsche", value: "Porsche" },
  { label: "Bentley", value: "Bentley" },
  { label: "Bugatti", value: "Bugatti" },
  { label: "McLaren", value: "McLaren" },
  { label: "Aston Martin", value: "Aston Martin" },
  { label: "Mercedes-Benz", value: "Mercedes-Benz" },
  { label: "BMW", value: "BMW" },
  { label: "Maserati", value: "Maserati" },
  { label: "Pagani", value: "Pagani" },
  { label: "Koenigsegg", value: "Koenigsegg" },
  { label: "Maybach", value: "Maybach" },
  { label: "Rimac", value: "Rimac" },
  { label: "Others", value: "__others__" },
];

const filters = [
  { label: "Make", key: "make", options: ["Bentley", "Ferrari", "Porsche", "Aston Martin", "Lamborghini", "Mercedes-Benz"] },
  { label: "Era", key: "era", options: ["Classic", "Modern"] },
  { label: "Body Style", key: "body", options: ["Coupe", "Sports Car", "Grand Tourer", "Convertible"] },
];

const Cars = () => {
  const { listings } = useCategoryListings({ categoryKey: "automobiles" });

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
    />
  );
};

export default Cars;
