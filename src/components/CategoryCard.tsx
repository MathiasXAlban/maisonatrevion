import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface CategoryCardProps {
  title: string;
  description: string;
  image: string;
  href: string;
  count?: number;
}

const CategoryCard = ({
  title,
  description,
  image,
  href,
  count,
}: CategoryCardProps) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7 }}
      className="group relative overflow-hidden"
    >
      <Link to={href} className="block">
        {/* Image */}
        <div className="image-reveal aspect-[3/4] md:aspect-[4/5]">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          {/* Count */}
          {count !== undefined && (
            <p className="text-xs uppercase tracking-[0.2em] text-luxury-ivory/60 mb-2">
              {count} Listings
            </p>
          )}

          {/* Title */}
          <h3 className="font-serif text-2xl md:text-3xl text-luxury-ivory mb-2">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-luxury-ivory/70 mb-4 line-clamp-2">
            {description}
          </p>

          {/* Link */}
          <span className="inline-flex items-center text-xs uppercase tracking-[0.15em] text-luxury-ivory/80 group-hover:text-luxury-gold transition-colors duration-300">
            View Collection
            <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
};

export default CategoryCard;
