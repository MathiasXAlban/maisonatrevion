import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import FavoriteButton from "@/components/FavoriteButton";
import { useFavoritesContext } from "@/contexts/FavoritesContext";

interface ListingCardProps {
  id: string;
  title: string;
  category: string;
  price: string;
  location?: string;
  image: string;
  href: string;
  status?: string;
}

const statusBadges: Record<string, { label: string; className: string }> = {
  under_offer: { label: "Under Offer", className: "bg-blue-900/80 text-blue-100" },
  reserved: { label: "Reserved", className: "bg-purple-900/80 text-purple-100" },
  sold: { label: "Sold", className: "bg-neutral-800/80 text-neutral-200" },
};

const ListingCard = ({
  id,
  title,
  category,
  price,
  location,
  image,
  href,
  status,
}: ListingCardProps) => {
  const { isFavorited, toggleFavorite } = useFavoritesContext();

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
        <div className="image-reveal aspect-[4/3] relative">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
          />
          {status && statusBadges[status] && (
            <span className={`absolute top-3 left-3 px-3 py-1 rounded text-xs font-semibold tracking-wide uppercase ${statusBadges[status].className}`}>
              {statusBadges[status].label}
            </span>
          )}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <FavoriteButton
              listingId={id}
              isFavorited={isFavorited(id)}
              onToggle={toggleFavorite}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="category-label mb-3">{category}</p>
          <h3 className="font-serif text-xl mb-2 group-hover:text-accent transition-colors duration-300">
            {title}
          </h3>
          {location && (
            <p className="text-sm text-muted-foreground mb-4">{location}</p>
          )}
          <p className="price-display">{price}</p>
        </div>
      </Link>
    </motion.article>
  );
};

export default ListingCard;
