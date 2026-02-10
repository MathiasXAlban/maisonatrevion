import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  User,
  Calendar,
  CheckCircle,
  XCircle,
  Trash2,
  Star,
  Loader2,
  ExternalLink,
} from "lucide-react";

interface ListingReviewData {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  price: number | null;
  currency: string | null;
  location: string | null;
  images: string[] | null;
  metadata: Record<string, any> | null;
  is_featured: boolean;
  created_at: string;
  seller_name?: string;
  seller_email?: string;
}

interface ListingReviewDialogProps {
  listing: ListingReviewData | null;
  open: boolean;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFeatured: (id: string, current: boolean) => void;
  isProcessing: boolean;
}

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
};

const metadataLabels: Record<string, string> = {
  // Real Estate
  property_type: "Property Type",
  bedrooms: "Bedrooms",
  bathrooms: "Bathrooms",
  square_feet: "Square Feet",
  lot_size: "Lot Size",
  year_built: "Year Built",
  amenities: "Amenities",
  // Automobiles
  make: "Make",
  model: "Model",
  year: "Year",
  mileage: "Mileage",
  engine: "Engine",
  transmission: "Transmission",
  exterior_color: "Exterior Color",
  interior_color: "Interior Color",
  fuel_type: "Fuel Type",
  drivetrain: "Drivetrain",
  vin: "VIN",
  // Timepieces
  brand: "Brand",
  reference_number: "Reference Number",
  movement: "Movement",
  case_material: "Case Material",
  case_diameter: "Case Diameter",
  dial_color: "Dial Color",
  bracelet_strap: "Bracelet/Strap",
  water_resistance: "Water Resistance",
  condition: "Condition",
  box_papers: "Box & Papers",
  // Common
  tags: "Tags",
};

const statusColors: Record<string, string> = {
  pending: "bg-secondary text-secondary-foreground",
  approved: "bg-accent/10 text-accent",
  rejected: "bg-destructive/10 text-destructive",
  unpublished: "bg-muted text-muted-foreground",
};

const ListingReviewDialog = ({
  listing,
  open,
  onClose,
  onApprove,
  onReject,
  onDelete,
  onToggleFeatured,
  isProcessing,
}: ListingReviewDialogProps) => {
  const [currentImage, setCurrentImage] = useState(0);

  if (!listing) return null;

  const images = listing.images?.length ? listing.images : ["/placeholder.svg"];
  const priceStr = listing.price
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: listing.currency || "USD",
        maximumFractionDigits: 0,
      }).format(listing.price)
    : "Price on request";

  const metadata = listing.metadata || {};
  const metaEntries = Object.entries(metadata).filter(
    ([key, value]) => key !== "tags" && value !== null && value !== undefined && value !== ""
  );
  const tags: string[] = metadata.tags || [];

  const prevImage = () => setCurrentImage((p) => (p === 0 ? images.length - 1 : p - 1));
  const nextImage = () => setCurrentImage((p) => (p === images.length - 1 ? 0 : p + 1));

  return (
    <Dialog open={open} onOpenChange={() => { setCurrentImage(0); onClose(); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={statusColors[listing.status]} variant="secondary">
                    {listing.status}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    {categoryLabels[listing.category] || listing.category}
                  </span>
                  {listing.is_featured && (
                    <Badge variant="outline" className="text-yellow-600 border-yellow-300">
                      <Star className="w-3 h-3 mr-1 fill-yellow-400" /> Featured
                    </Badge>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-900">{listing.title}</h2>
              </div>
              <span className="text-2xl font-semibold text-slate-900">{priceStr}</span>
            </div>

            {/* Image Gallery */}
            <div className="relative aspect-[16/9] bg-slate-100 rounded-lg overflow-hidden mb-4">
              <img
                src={images[currentImage]}
                alt={`${listing.title} — image ${currentImage + 1}`}
                className="w-full h-full object-contain bg-slate-50"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white shadow"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white shadow"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    {currentImage + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`shrink-0 w-16 h-16 rounded overflow-hidden border-2 transition-colors ${
                      i === currentImage ? "border-slate-900" : "border-transparent hover:border-slate-300"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Info Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Left: Details */}
              <div>
                {listing.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
                    <MapPin className="w-4 h-4" />
                    <span>{listing.location}</span>
                  </div>
                )}

                {/* Seller */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg mb-4">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center">
                    <User className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {listing.seller_name || "Unknown"}
                    </p>
                    <p className="text-xs text-slate-500">{listing.seller_email || "—"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="w-3 h-3" />
                  Submitted {new Date(listing.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              </div>

              {/* Right: Metadata */}
              <div>
                {metaEntries.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Listing Details</h3>
                    {metaEntries.map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm py-1.5 border-b border-slate-100 last:border-0">
                        <span className="text-slate-500">{metadataLabels[key] || key}</span>
                        <span className="text-slate-900 font-medium text-right max-w-[60%] truncate">
                          {Array.isArray(value) ? value.join(", ") : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {tags.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-slate-700 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {listing.description}
                </p>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleFeatured(listing.id, listing.is_featured)}
                  className="text-slate-600"
                >
                  <Star className={`w-4 h-4 mr-2 ${listing.is_featured ? "fill-yellow-400 text-yellow-400" : ""}`} />
                  {listing.is_featured ? "Unfeature" : "Feature"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="text-slate-600"
                >
                  <a href={`/listing/${listing.id}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View
                  </a>
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(listing.id)}
                  disabled={isProcessing}
                  className="text-destructive border-destructive/30 hover:bg-destructive/10"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1" />}
                  Delete
                </Button>

                {(listing.status === "pending" || listing.status === "rejected") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onReject(listing.id)}
                    disabled={isProcessing || listing.status === "rejected"}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>
                )}

                {listing.status !== "approved" && (
                  <Button
                    size="sm"
                    onClick={() => onApprove(listing.id)}
                    disabled={isProcessing}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-1" />}
                    Approve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ListingReviewDialog;
