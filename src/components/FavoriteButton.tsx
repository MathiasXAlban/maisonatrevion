import { Heart } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface FavoriteButtonProps {
  listingId: string;
  isFavorited: boolean;
  onToggle: (listingId: string) => Promise<boolean | undefined>;
  className?: string;
  size?: "sm" | "md";
}

const FavoriteButton = ({ listingId, isFavorited, onToggle, className = "", size = "sm" }: FavoriteButtonProps) => {
  const { user } = useAuth();

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites.",
        variant: "destructive",
      });
      return;
    }

    await onToggle(listingId);
  };

  const iconSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  const btnSize = size === "sm" ? "w-8 h-8" : "w-10 h-10";

  return (
    <button
      onClick={handleClick}
      className={`${btnSize} flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-all duration-200 ${className}`}
      aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        className={`${iconSize} transition-colors duration-200 ${
          isFavorited
            ? "fill-red-500 text-red-500"
            : "text-muted-foreground hover:text-foreground"
        }`}
      />
    </button>
  );
};

export default FavoriteButton;
