import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import FavoriteButton from "@/components/FavoriteButton";
import { useFavoritesContext } from "@/contexts/FavoritesContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import ReportListingDialog from "@/components/ReportListingDialog";

interface ListingCardProps {
  id: string;
  title: string;
  category: string;
  price: string;
  location?: string;
  image: string;
  href: string;
  status?: string;
  /** Raw numeric price for currency conversion */
  rawPrice?: number | null;
  /** Original currency code */
  currency?: string | null;
  /** Listing metadata (for rental suffix) */
  metadata?: Record<string, any> | null;
}

const statusBadges: Record<string, { label: string; className: string }> = {
  under_offer: { label: "Under Offer", className: "bg-blue-900/90 text-white" },
  reserved: { label: "Reserved", className: "bg-purple-900/90 text-white" },
  sold: { label: "Sold", className: "bg-neutral-900/90 text-white" },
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
  rawPrice,
  currency,
  metadata,
}: ListingCardProps) => {
  const { isFavorited, toggleFavorite } = useFavoritesContext();
  const { selectedCurrency, formatConvertedPrice } = useCurrency();

  // Use converted price if raw data available and a currency is selected
  const displayPrice =
    selectedCurrency && rawPrice
      ? formatConvertedPrice(rawPrice, currency, metadata)
      : price;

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
        <div className="image-reveal aspect-[4/3] relative bg-muted">
          <img
            src={image}
            alt={title}
            className={`w-full h-full object-contain transition-all duration-300 ${
              status === "sold" ? "grayscale-[40%] brightness-75" : ""
            }`}
          />
          {status === "sold" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-neutral-950/80 backdrop-blur-sm px-8 py-2 -rotate-12">
                <span className="text-white text-2xl font-serif font-bold uppercase tracking-[0.2em]">
                  Sold
                </span>
              </div>
            </div>
          )}
          {status && status !== "sold" && statusBadges[status] && (
            <span className={`absolute top-3 left-3 px-4 py-1.5 rounded text-sm font-semibold tracking-wide uppercase ${statusBadges[status].className}`}>
              {statusBadges[status].label}
            </span>
          )}
          {metadata?.listing_type === "For rent" && (
            <span className={`absolute ${status && status !== "sold" && statusBadges[status] ? "top-12" : "top-3"} left-3 px-4 py-1.5 rounded text-sm font-semibold tracking-wide uppercase bg-emerald-700/90 text-white`}>
              For Rent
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
          <div className="flex items-center justify-between">
            <p className="price-display">{displayPrice}</p>
            <span onClick={(e) => e.preventDefault()}>
              <ReportListingDialog listingId={id} listingTitle={title} variant="icon" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export default ListingCard;
