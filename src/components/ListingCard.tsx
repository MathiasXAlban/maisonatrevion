import { motion } from "framer-motion";
import { Link } from "react-router-dom";

interface ListingCardProps {
  id: string;
  title: string;
  category: string;
  price: string;
  location?: string;
  image: string;
  href: string;
}

const ListingCard = ({
  title,
  category,
  price,
  location,
  image,
  href,
}: ListingCardProps) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
      className="listing-card group"
    >
      <Link to={href} className="block">
        {/* Image */}
        <div className="image-reveal aspect-[4/3]">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Category */}
          <p className="category-label mb-3">{category}</p>

          {/* Title */}
          <h3 className="font-serif text-xl mb-2 group-hover:text-accent transition-colors duration-300">
            {title}
          </h3>

          {/* Location */}
          {location && (
            <p className="text-sm text-muted-foreground mb-4">{location}</p>
          )}

          {/* Price */}
          <p className="price-display">{price}</p>
        </div>
      </Link>
    </motion.article>
  );
};

export default ListingCard;
