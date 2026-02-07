import { createContext, useContext, ReactNode } from "react";
import { useFavorites, FavoriteListing } from "@/hooks/useFavorites";

interface FavoritesContextType {
  favoriteListings: FavoriteListing[];
  isLoading: boolean;
  toggleFavorite: (listingId: string) => Promise<boolean | undefined>;
  isFavorited: (listingId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const favorites = useFavorites();
  return (
    <FavoritesContext.Provider value={favorites}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavoritesContext = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavoritesContext must be used within FavoritesProvider");
  return ctx;
};
