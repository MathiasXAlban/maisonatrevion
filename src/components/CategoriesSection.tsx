import { motion } from "framer-motion";
import CategoryCard from "./CategoryCard";
import SectionHeader from "./SectionHeader";

// Import images
import estateImage from "@/assets/featured-estate.jpg";
import carImage from "@/assets/featured-car.jpg";
import watchImage from "@/assets/featured-watch.jpg";
import collectibleImage from "@/assets/featured-collectible.jpg";

const categories = [
  {
    title: "Real Estate",
    description: "Distinguished estates, private villas, and architectural masterpieces across the world's most coveted locations.",
    image: estateImage,
    href: "/real-estate",
    count: 48,
  },
  {
    title: "Automobiles",
    description: "Rare classics, limited editions, and bespoke vehicles representing the pinnacle of automotive excellence.",
    image: carImage,
    href: "/cars",
    count: 32,
  },
  {
    title: "Timepieces",
    description: "Exceptional horological creations from the world's most revered maisons and independent artisans.",
    image: watchImage,
    href: "/watches",
    count: 56,
  },
  {
    title: "Collectibles",
    description: "Fine art, rare wines, vintage spirits, and other coveted assets for the discerning collector.",
    image: collectibleImage,
    href: "/collectibles",
    count: 24,
  },
];

const CategoriesSection = () => {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <SectionHeader
          label="Collections"
          title="Curated Categories"
          description="Explore our meticulously curated selection of extraordinary assets, each representing the finest in its class."
        />

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mt-16"
        >
          {categories.map((category, index) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <CategoryCard {...category} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default CategoriesSection;
