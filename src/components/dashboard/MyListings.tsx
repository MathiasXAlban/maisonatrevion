import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Edit2, Trash2, Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import RealEstateForm from "./RealEstateForm";
import AutomobilesForm from "./AutomobilesForm";
import TimepiecesForm from "./TimepiecesForm";

interface UserListing {
  id: string;
  title: string;
  category: string;
  status: string;
  price: number | null;
  currency: string | null;
  location: string | null;
  description: string | null;
  images: string[] | null;
  metadata: any;
  created_at: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-secondary text-secondary-foreground border-border" },
  pending: { label: "Pending Review", className: "bg-amber-100 text-amber-800 border-amber-200" },
  approved: { label: "Live", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  active: { label: "Active", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  under_offer: { label: "Under Offer", className: "bg-blue-100 text-blue-800 border-blue-200" },
  reserved: { label: "Reserved", className: "bg-purple-100 text-purple-800 border-purple-200" },
  sold: { label: "Sold", className: "bg-muted text-muted-foreground border-border" },
  rejected: { label: "Declined", className: "bg-red-100 text-red-800 border-red-200" },
  declined: { label: "Declined", className: "bg-red-100 text-red-800 border-red-200" },
};

const userStatuses = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "under_offer", label: "Under Offer" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
];

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
};

const MyListings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [listings, setListings] = useState<UserListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingListing, setEditingListing] = useState<UserListing | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setListings(data || []);
    } catch (err) {
      console.error("Error fetching listings:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("listings")
        .delete()
        .eq("id", deletingId);

      if (error) throw error;
      toast({ title: "Listing deleted" });
      fetchListings();
    } catch (err) {
      console.error("Delete error:", err);
      toast({ title: "Error", description: "Failed to delete listing.", variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (listingId: string, newStatus: string) => {
    setUpdatingId(listingId);
    try {
      const { error } = await supabase
        .from("listings")
        .update({ status: newStatus })
        .eq("id", listingId);

      if (error) throw error;

      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, status: newStatus } : l))
      );
      toast({ title: "Status updated", description: `Listing set to ${statusConfig[newStatus]?.label || newStatus}` });
    } catch (err) {
      console.error("Status update error:", err);
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "Price on request";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
  };

  // Rejected/declined listings can't have their status changed by users
  const isLockedStatus = (status: string) => status === "rejected" || status === "declined";

  if (editingListing) {
    const cancelEdit = () => setEditingListing(null);
    const FormComponent = editingListing.category === "real_estate" ? RealEstateForm
      : editingListing.category === "automobiles" ? AutomobilesForm
      : TimepiecesForm;

    return (
      <div>
        <h3 className="font-serif text-xl mb-6">Edit Listing</h3>
        <FormComponent
          onSuccess={fetchListings}
          editingListing={editingListing}
          onCancelEdit={cancelEdit}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">You haven't created any listings yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 border border-border/50 rounded px-3 py-2">
        <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
        <span>To edit a listing, set its status to <strong className="text-foreground">Draft</strong> first.</span>
      </div>
      {listings.map((listing) => (
        <div
          key={listing.id}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-card border border-border/50 rounded"
        >
          {/* Thumbnail */}
          {listing.images && listing.images[0] && (
            <div className="w-20 h-20 rounded overflow-hidden flex-shrink-0">
              <img src={listing.images[0]} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h4 className="font-serif text-lg truncate">{listing.title}</h4>
            <p className="text-sm text-muted-foreground">
              {categoryLabels[listing.category] || listing.category} · {formatPrice(listing.price)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(listing.created_at).toLocaleDateString()}
            </p>
          </div>

          {/* Status + Actions */}
          <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
            {isLockedStatus(listing.status) ? (
              <Badge variant="outline" className={statusConfig[listing.status]?.className || ""}>
                {statusConfig[listing.status]?.label || listing.status}
              </Badge>
            ) : (
              <Select
                value={listing.status}
                onValueChange={(val) => handleStatusChange(listing.id, val)}
                disabled={updatingId === listing.id}
              >
                <SelectTrigger className="w-40 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {userStatuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {(listing.status === "pending" || listing.status === "draft") && (
              <Button variant="ghost" size="icon" onClick={() => setEditingListing(listing)} title="Edit">
                <Edit2 className="h-4 w-4" />
              </Button>
            )}

            <Button variant="ghost" size="icon" onClick={() => setDeletingId(listing.id)} title="Delete">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}

      {/* Delete dialog */}
      <Dialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Listing</DialogTitle>
            <DialogDescription>This action cannot be undone. The listing will be permanently removed.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingId(null)} disabled={isDeleting}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyListings;
