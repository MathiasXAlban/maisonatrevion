import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import ImageLightbox from "@/components/ImageLightbox";
import { ChevronLeft, ChevronRight, MapPin, User, Calendar, Building2, Mail, Phone, Globe } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
import { useFavoritesContext } from "@/contexts/FavoritesContext";
import ContactSellerDialog from "@/components/ContactSellerDialog";
import ReportListingDialog from "@/components/ReportListingDialog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useListingDetail } from "@/hooks/useListingDetail";
import { Skeleton } from "@/components/ui/skeleton";
import { formatListingPrice } from "@/lib/formatPrice";
import { useCurrency } from "@/contexts/CurrencyContext";
import CurrencySelector from "@/components/CurrencySelector";

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  watches: "Timepieces",
};

const categoryRoutes: Record<string, string> = {
  real_estate: "/real-estate",
  automobiles: "/cars",
  watches: "/watches",
};

const ListingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { listing, isLoading, error } = useListingDetail(id);
  const { isFavorited, toggleFavorite } = useFavoritesContext();
  const { formatConvertedPrice, selectedCurrency } = useCurrency();
  const [currentImage, setCurrentImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navigation variant="solid" />
        <div className="pt-28 pb-16 container mx-auto px-6 lg:px-12">
          <Skeleton className="w-full aspect-[16/9] mb-8" />
          <Skeleton className="h-10 w-2/3 mb-4" />
          <Skeleton className="h-6 w-1/3 mb-8" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen">
        <Navigation variant="solid" />
        <div className="pt-32 pb-16 container mx-auto px-6 lg:px-12 text-center">
          <h1 className="font-serif text-3xl mb-4">{error || "Listing not found"}</h1>
          <Link to="/" className="btn-luxury-outline text-foreground">
            Return Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : ["/placeholder.svg"];
  const meta = listing.metadata as Record<string, any>;
  const priceStr = selectedCurrency
    ? formatConvertedPrice(listing.price, listing.currency, meta)
    : formatListingPrice(listing.price, listing.currency, meta);

  const catLabel = categoryLabels[listing.category] || listing.category;
  const catRoute = categoryRoutes[listing.category] || "/";

  const prevImage = () => setCurrentImage((p) => (p === 0 ? images.length - 1 : p - 1));
  const nextImage = () => setCurrentImage((p) => (p === images.length - 1 ? 0 : p + 1));

  const memberSince = listing.seller?.created_at
    ? new Date(listing.seller.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : null;

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

      <main className="pt-24 pb-16 lg:pt-28">
        {/* Breadcrumb */}
        <div className="container mx-auto px-6 lg:px-12 mb-8">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link to={catRoute} className="hover:text-foreground transition-colors">{catLabel}</Link>
            <span>/</span>
            <span className="text-foreground truncate max-w-[200px]">{listing.title}</span>
          </nav>
        </div>

        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Left: Images */}
            <div className="lg:col-span-2">
              {/* Main Image */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative aspect-[4/3] bg-muted overflow-hidden mb-4"
              >
                <img
                  key={currentImage}
                  src={images[currentImage]}
                  alt={`${listing.title} — image ${currentImage + 1}`}
                  className={`w-full h-full object-contain transition-all duration-300 cursor-zoom-in ${
                    listing.status === "sold" ? "grayscale-[40%] brightness-75" : ""
                  }`}
                  onClick={() => setLightboxOpen(true)}
                />

                {/* Sold overlay banner */}
                {listing.status === "sold" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-neutral-950/85 backdrop-blur-sm px-12 py-4 -rotate-12 shadow-2xl">
                      <span className="text-white text-4xl md:text-5xl font-serif font-bold uppercase tracking-[0.2em]">
                        Sold
                      </span>
                    </div>
                  </div>
                )}

                {/* Under Offer / Reserved overlay */}
                {listing.status && ["under_offer", "reserved"].includes(listing.status) && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent py-4 px-6">
                    <span className="text-white text-lg font-semibold uppercase tracking-[0.15em]">
                      {listing.status === "under_offer" ? "Under Offer" : "Reserved"}
                    </span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
                      aria-label="Next image"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentImage(i)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            i === currentImage ? "bg-background" : "bg-background/40"
                          }`}
                          aria-label={`View image ${i + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </motion.div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImage(i)}
                      className={`shrink-0 w-20 h-20 overflow-hidden border-2 transition-colors ${
                        i === currentImage ? "border-accent" : "border-transparent hover:border-border"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-12"
              >
                <h2 className="font-serif text-2xl mb-6">Description</h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {listing.description || "No description provided."}
                </div>
              </motion.div>
            </div>

            {/* Right: Details Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="sticky top-28"
              >
                <p className="category-label mb-3">{catLabel}</p>
                <h1 className="font-serif text-3xl lg:text-4xl mb-4">{listing.title}</h1>

                {/* Status Banner */}
                {listing.status === "sold" && (
                  <div className="bg-neutral-950 text-white text-center py-3 px-6 mb-6 uppercase tracking-[0.2em] font-serif text-lg font-semibold">
                    This listing has been sold
                  </div>
                )}
                {listing.status && ["under_offer", "reserved"].includes(listing.status) && (
                  <div className={`text-center py-3 px-6 mb-6 uppercase tracking-[0.15em] font-semibold text-sm ${
                    listing.status === "reserved" ? "bg-purple-950 text-white" : "bg-blue-950 text-white"
                  }`}>
                    {listing.status === "under_offer" ? "Currently Under Offer" : "Currently Reserved"}
                  </div>
                )}

                {listing.location && (
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-6">
                    <MapPin className="w-4 h-4" />
                    <span>{listing.location}</span>
                  </div>
                )}

                <div className="divider-elegant my-6 !mx-0 !w-12" />

                <div className="mb-4">
                  <CurrencySelector compact />
                </div>

                <div className="flex items-center justify-between mb-8">
                  <p className="font-serif text-3xl">{priceStr}</p>
                  <FavoriteButton
                    listingId={listing.id}
                    isFavorited={isFavorited(listing.id)}
                    onToggle={toggleFavorite}
                    size="md"
                  />
                </div>

                {/* Seller Info */}
                <div className="border border-border/50 p-6 bg-card">
                  <p className="category-label mb-4">Listed by</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                      {listing.seller?.avatar_url ? (
                        <img
                          src={listing.seller.avatar_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">
                        {listing.seller?.full_name || "Private Seller"}
                      </p>
                      {memberSince && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          Member since {memberSince}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Seller Business & Contact from metadata */}
                  {(listing.metadata as any)?.seller_type && (
                    <div className="mt-5 pt-5 border-t border-border/30 space-y-3">
                      {(listing.metadata as any)?.seller_business_name && (
                        <p className="font-serif text-lg text-foreground">{(listing.metadata as any).seller_business_name}</p>
                      )}
                      {(listing.metadata as any)?.seller_full_name && (
                        <p className="font-serif text-lg text-foreground">{(listing.metadata as any).seller_full_name}</p>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="text-foreground">{(listing.metadata as any).seller_type}</span>
                      </div>
                      {(listing.metadata as any)?.seller_email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                          <a href={`mailto:${(listing.metadata as any).seller_email}`} className="text-foreground hover:text-accent transition-colors">
                            {(listing.metadata as any).seller_email}
                          </a>
                        </div>
                      )}
                      {(listing.metadata as any)?.seller_phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                          <a href={`tel:${(listing.metadata as any).seller_phone}`} className="text-foreground hover:text-accent transition-colors">
                            {(listing.metadata as any).seller_phone}
                          </a>
                        </div>
                      )}
                      {(listing.metadata as any)?.seller_website && (
                        <div className="flex items-center gap-2 text-sm">
                          <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
                          <a
                            href={(listing.metadata as any).seller_website.startsWith("http") ? (listing.metadata as any).seller_website : `https://${(listing.metadata as any).seller_website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-foreground hover:text-accent transition-colors truncate"
                          >
                            {(listing.metadata as any).seller_website.replace(/^https?:\/\//, "")}
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Contact Seller — hidden when sold */}
                  {listing.status !== "sold" && (
                    <div className="mt-6">
                      <ContactSellerDialog
                        listingId={listing.id}
                        listingTitle={listing.title}
                        sellerId={listing.user_id}
                      />
                    </div>
                  )}
                </div>

                {/* Date listed & Report */}
                <div className="flex items-center justify-between mt-6">
                  <p className="text-xs text-muted-foreground">
                    Listed {new Date(listing.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <ReportListingDialog listingId={listing.id} listingTitle={listing.title} variant="icon" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      <ImageLightbox
        images={images}
        initialIndex={currentImage}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        title={listing.title}
      />

      <Footer />
    </div>
  );
};

export default ListingDetail;
