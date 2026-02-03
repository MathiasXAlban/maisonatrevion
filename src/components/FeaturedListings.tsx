import { motion } from "framer-motion";
import ListingCard from "./ListingCard";
import SectionHeader from "./SectionHeader";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Import images
import estateImage from "@/assets/featured-estate.jpg";
import carImage from "@/assets/featured-car.jpg";
import watchImage from "@/assets/featured-watch.jpg";

const featuredListings = [
  {
    id: "1",
    title: "Château de Lumière",
    category: "Real Estate",
    price: "€28,500,000",
    location: "Loire Valley, France",
    image: estateImage,
    href: "/listing/1",
  },
  {
    id: "2",
    title: "1962 Bentley S2 Continental",
    category: "Automobiles",
    price: "£485,000",
    location: "London, United Kingdom",
    image: carImage,
    href: "/listing/2",
  },
  {
    id: "3",
    title: "Patek Philippe Nautilus",
    category: "Timepieces",
    price: "CHF 145,000",
    location: "Geneva, Switzerland",
    image: watchImage,
    href: "/listing/3",
  },
];

const FeaturedListings = () => {
  return (
    <section className="py-24 lg:py-32 bg-secondary/30">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-16">
          <SectionHeader
            label="Featured"
            title="Editor's Selection"
            description="Handpicked by our curators, these exceptional offerings represent the pinnacle of their respective categories."
            align="left"
          />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 lg:mt-0"
          >
            <Link
              to="/featured"
              className="inline-flex items-center text-sm uppercase tracking-luxury text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              View All Featured
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredListings.map((listing, index) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
            >
              <ListingCard {...listing} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;
