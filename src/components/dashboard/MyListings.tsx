import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Edit2, Trash2, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CreateListingForm from "./CreateListingForm";

interface UserListing {
  id: string;
  title: string;
  category: string;
  status: string;
  price: number | null;
  location: string | null;
  description: string | null;
  images: string[] | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending Review", className: "bg-amber-100 text-amber-800 border-amber-200" },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  rejected: { label: "Declined", className: "bg-red-100 text-red-800 border-red-200" },
  declined: { label: "Declined", className: "bg-red-100 text-red-800 border-red-200" },
};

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

  const formatPrice = (price: number | null) => {
    if (!price) return "Price on request";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
  };

  if (editingListing) {
    return (
      <div>
        <h3 className="font-serif text-xl mb-6">Edit Listing</h3>
        <CreateListingForm
          onSuccess={fetchListings}
          editingListing={editingListing}
          onCancelEdit={() => setEditingListing(null)}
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
          <div className="flex items-center gap-3 flex-shrink-0">
            <Badge variant="outline" className={statusConfig[listing.status]?.className || ""}>
              {statusConfig[listing.status]?.label || listing.status}
            </Badge>

            {listing.status === "pending" && (
              <Button variant="ghost" size="icon" onClick={() => setEditingListing(listing)} title="Edit">
                <Edit2 className="h-4 w-4" />
              </Button>
            )}

            {listing.status === "pending" && (
              <Button variant="ghost" size="icon" onClick={() => setDeletingId(listing.id)} title="Delete">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
          </div>
        </div>
      ))}

      {/* Delete dialog */}
      <Dialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Listing</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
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
