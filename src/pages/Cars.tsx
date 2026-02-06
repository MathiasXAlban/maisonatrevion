import CategoryPageLayout, { CategoryListing } from "@/components/CategoryPageLayout";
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

const listings: CategoryListing[] = [
  {
    id: "car-1",
    title: "1962 Bentley S2 Continental",
    category: "Automobiles",
    price: "£485,000",
    priceValue: 485000,
    location: "London, United Kingdom",
    image: heroImage,
    href: "/listing/car-1",
    tags: ["Bentley", "Classic", "Coupe"],
  },
  {
    id: "car-2",
    title: "Ferrari 250 GT Berlinetta",
    category: "Automobiles",
    price: "$6,200,000",
    priceValue: 6200000,
    location: "Modena, Italy",
    image: heroImage,
    href: "/listing/car-2",
    tags: ["Ferrari", "Classic", "Coupe"],
  },
  {
    id: "car-3",
    title: "Porsche 911 GT3 RS",
    category: "Automobiles",
    price: "€290,000",
    priceValue: 290000,
    location: "Stuttgart, Germany",
    image: heroImage,
    href: "/listing/car-3",
    tags: ["Porsche", "Modern", "Sports Car"],
  },
  {
    id: "car-4",
    title: "Aston Martin DB5",
    category: "Automobiles",
    price: "£1,250,000",
    priceValue: 1250000,
    location: "Surrey, United Kingdom",
    image: heroImage,
    href: "/listing/car-4",
    tags: ["Aston Martin", "Classic", "Grand Tourer"],
  },
  {
    id: "car-5",
    title: "Lamborghini Miura P400 SV",
    category: "Automobiles",
    price: "$3,800,000",
    priceValue: 3800000,
    location: "Beverly Hills, California",
    image: heroImage,
    href: "/listing/car-5",
    tags: ["Lamborghini", "Classic", "Sports Car"],
  },
  {
    id: "car-6",
    title: "Mercedes-Benz 300SL Gullwing",
    category: "Automobiles",
    price: "€1,950,000",
    priceValue: 1950000,
    location: "Munich, Germany",
    image: heroImage,
    href: "/listing/car-6",
    tags: ["Mercedes-Benz", "Classic", "Coupe"],
  },
];

const filters = [
  {
    label: "Make",
    key: "make",
    options: ["Bentley", "Ferrari", "Porsche", "Aston Martin", "Lamborghini", "Mercedes-Benz"],
  },
  {
    label: "Era",
    key: "era",
    options: ["Classic", "Modern"],
  },
  {
    label: "Body Style",
    key: "body",
    options: ["Coupe", "Sports Car", "Grand Tourer", "Convertible"],
  },
];

const Cars = () => (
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

export default Cars;
