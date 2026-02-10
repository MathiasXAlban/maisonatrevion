import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CategoryCard from "./CategoryCard";
import SectionHeader from "./SectionHeader";
import { supabase } from "@/integrations/supabase/client";

import estateImage from "@/assets/category-estate.jpg";
import carImage from "@/assets/category-car.jpg";
import watchImage from "@/assets/category-watch.jpg";

const categoryData = [
  {
    title: "Real Estate",
    key: "real_estate",
    description: "Distinguished estates, private villas, and architectural masterpieces across the world's most coveted locations.",
    image: estateImage,
    href: "/real-estate",
  },
  {
    title: "Automobiles",
    key: "automobiles",
    description: "Rare classics, limited editions, and bespoke vehicles representing the pinnacle of automotive excellence.",
    image: carImage,
    href: "/cars",
  },
  {
    title: "Timepieces",
    key: "timepieces",
    description: "Exceptional horological creations from the world's most revered maisons and independent artisans.",
    image: watchImage,
    href: "/watches",
  },
];

const CategoriesSection = () => {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchCounts = async () => {
      const { data } = await supabase
        .from("listings")
        .select("category")
        .in("status", ["approved", "active", "under_offer", "reserved", "sold"]);

      if (data) {
        const map: Record<string, number> = {};
        data.forEach((l) => {
          map[l.category] = (map[l.category] || 0) + 1;
        });
        setCounts(map);
      }
    };
    fetchCounts();
  }, []);

  const categories = categoryData.map((c) => ({
    ...c,
    count: counts[c.key] || 0,
  }));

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
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-16"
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
