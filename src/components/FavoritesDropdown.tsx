import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { FavoriteListing } from "@/hooks/useFavorites";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface FavoritesDropdownProps {
  favorites: FavoriteListing[];
  useDarkText: boolean;
}

const categoryRoutes: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
  watches: "Timepieces",
};

const FavoritesDropdown = ({ favorites, useDarkText }: FavoritesDropdownProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={`relative p-2 transition-colors duration-300 ${
            useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"
          }`}
          aria-label="Favorites"
        >
          <Heart className={`h-5 w-5 ${favorites.length > 0 ? "fill-red-500 text-red-500" : ""}`} />
          {favorites.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
              {favorites.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0" sideOffset={12}>
        <div className="p-4 border-b border-border/50">
          <h3 className="font-serif text-sm font-medium">Saved Listings</h3>
        </div>
        {favorites.length === 0 ? (
          <div className="p-6 text-center">
            <Heart className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No saved listings yet</p>
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {favorites.map((listing) => {
              const priceStr = listing.price
                ? new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: listing.currency || "USD",
                    maximumFractionDigits: 0,
                  }).format(listing.price)
                : "Price on request";

              return (
                <Link
                  key={listing.id}
                  to={`/listing/${listing.id}`}
                  className="flex items-center gap-3 p-3 hover:bg-secondary/50 transition-colors border-b border-border/20 last:border-0"
                >
                  <div className="w-12 h-12 shrink-0 bg-muted overflow-hidden">
                    <img
                      src={listing.images?.[0] || "/placeholder.svg"}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{listing.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {categoryRoutes[listing.category] || listing.category} · {priceStr}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default FavoritesDropdown;
