import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

import estateImage from "@/assets/category-estate.jpg";
import carImage from "@/assets/category-car.jpg";
import watchImage from "@/assets/category-watch.jpg";

const categories = [
  {
    title: "Real Estate",
    subtitle: "Distinguished Estates & Private Villas",
    description:
      "Explore architectural masterpieces and private estates across the world's most coveted addresses.",
    image: estateImage,
    href: "/real-estate",
  },
  {
    title: "Automobiles",
    subtitle: "Rare Classics & Limited Editions",
    description:
      "Discover bespoke vehicles and rare collector cars representing the pinnacle of automotive excellence.",
    image: carImage,
    href: "/cars",
  },
  {
    title: "Timepieces",
    subtitle: "Exceptional Horological Creations",
    description:
      "Browse exceptional watches from the world's most revered maisons and independent artisans.",
    image: watchImage,
    href: "/watches",
  },
];

const Collections = () => {
  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

      <main className="pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center mb-20 lg:mb-28"
          >
            <p className="category-label mb-5">Browse by Category</p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6">
              Our Collections
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
              Select a category to explore our meticulously curated selection of
              extraordinary assets.
            </p>
          </motion.div>

          {/* Category Cards */}
          <div className="space-y-16 lg:space-y-0 lg:grid lg:grid-cols-1 lg:gap-0">
            {categories.map((cat, index) => {
              const isEven = index % 2 === 1;

              return (
                <motion.div
                  key={cat.title}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: index * 0.15 }}
                >
                  <Link
                    to={cat.href}
                    className="group block"
                  >
                    <div
                      className={`flex flex-col ${
                        isEven ? "lg:flex-row-reverse" : "lg:flex-row"
                      } items-stretch`}
                    >
                      {/* Image */}
                      <div className="lg:w-3/5 overflow-hidden">
                        <div className="aspect-[16/10] lg:aspect-auto lg:h-[420px] overflow-hidden">
                          <img
                            src={cat.image}
                            alt={cat.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="lg:w-2/5 flex items-center">
                        <div className={`py-10 lg:py-0 ${isEven ? "lg:pr-16 lg:pl-8" : "lg:pl-16 lg:pr-8"}`}>
                          <p className="category-label mb-4">{cat.subtitle}</p>
                          <h2 className="font-serif text-3xl lg:text-4xl mb-5 group-hover:text-accent transition-colors duration-300">
                            {cat.title}
                          </h2>
                          <p className="text-muted-foreground leading-relaxed mb-8">
                            {cat.description}
                          </p>
                          <span className="inline-flex items-center gap-2 text-sm uppercase tracking-wider font-medium text-foreground group-hover:text-accent transition-colors duration-300">
                            Explore
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    {index < categories.length - 1 && (
                      <div className="hidden lg:block divider-elegant my-0 !w-full opacity-30 mt-0" />
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Collections;
