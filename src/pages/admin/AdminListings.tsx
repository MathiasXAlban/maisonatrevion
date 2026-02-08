import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ListingReviewDialog from "@/components/admin/ListingReviewDialog";
import {
  CheckCircle,
  XCircle,
  Star,
  Trash2,
  Search,
  Loader2,
  EyeOff,
  Eye,
  FileSearch,
} from "lucide-react";

interface Listing {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  is_featured: boolean;
  price: number | null;
  currency: string | null;
  location: string | null;
  images: string[] | null;
  metadata: Record<string, any> | null;
  created_at: string;
  user_id: string;
  seller_email?: string;
  seller_name?: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-secondary text-secondary-foreground",
  approved: "bg-accent/10 text-accent",
  rejected: "bg-destructive/10 text-destructive",
  declined: "bg-destructive/10 text-destructive",
  unpublished: "bg-muted text-muted-foreground",
};

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
};

const AdminListings = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [dialogAction, setDialogAction] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reviewListing, setReviewListing] = useState<Listing | null>(null);
  
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  // Initialize filter from URL params
  useEffect(() => {
    const urlStatus = searchParams.get("status");
    if (urlStatus) {
      setStatusFilter(urlStatus);
    }
  }, [searchParams]);

  const fetchListings = async () => {
    try {
      // Fetch listings with seller info (using type assertion since types may not be updated)
      let query = supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      if (categoryFilter !== "all") {
        query = query.eq("category", categoryFilter);
      }

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const { data: listingsData, error: listingsError } = await query;

      if (listingsError) throw listingsError;

      // Fetch profiles for seller info
      const userIds = [...new Set((listingsData || []).map((l: any) => l.user_id))];
      
      let profilesMap: Record<string, { email: string; full_name: string | null }> = {};
      
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, email, full_name")
          .in("id", userIds);
        
        (profilesData || []).forEach((p: any) => {
          profilesMap[p.id] = { email: p.email, full_name: p.full_name };
        });
      }

      const enrichedListings: Listing[] = (listingsData || []).map((listing: any) => ({
        ...listing,
        seller_email: profilesMap[listing.user_id]?.email,
        seller_name: profilesMap[listing.user_id]?.full_name,
      }));

      setListings(enrichedListings);
    } catch (error) {
      console.error("Error fetching listings:", error);
      toast({
        title: "Error",
        description: "Failed to fetch listings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [statusFilter, categoryFilter, searchQuery]);

  const updateListingStatus = async (id: string, status: string) => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from("listings")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Listing ${status}`,
      });

      fetchListings();
    } catch (error) {
      console.error("Error updating listing:", error);
      toast({
        title: "Error",
        description: "Failed to update listing",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setDialogAction(null);
      setSelectedListing(null);
    }
  };

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    try {
      // Enforce max 3 featured listings
      if (!currentValue) {
        const { count, error: countError } = await supabase
          .from("listings")
          .select("*", { count: "exact", head: true })
          .eq("is_featured", true);

        if (countError) throw countError;

        if ((count || 0) >= 3) {
          toast({
            title: "Limit reached",
            description: "Maximum 3 featured listings allowed. Unfeature one first.",
            variant: "destructive",
          });
          return;
        }
      }

      const { error } = await supabase
        .from("listings")
        .update({ is_featured: !currentValue })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: currentValue ? "Listing unfeatured" : "Listing featured",
      });

      fetchListings();
    } catch (error) {
      console.error("Error toggling featured:", error);
      toast({
        title: "Error",
        description: "Failed to update listing",
        variant: "destructive",
      });
    }
  };

  const deleteListing = async (id: string) => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from("listings")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Listing deleted",
      });

      fetchListings();
    } catch (error) {
      console.error("Error deleting listing:", error);
      toast({
        title: "Error",
        description: "Failed to delete listing",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setDialogAction(null);
      setSelectedListing(null);
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Listings</h1>
        <p className="text-slate-500 mt-1">Manage marketplace listings</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search listings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="unpublished">Unpublished</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="real_estate">Real Estate</SelectItem>
            <SelectItem value="automobiles">Automobiles</SelectItem>
            <SelectItem value="timepieces">Timepieces</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                </TableCell>
              </TableRow>
            ) : listings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                  No listings found
                </TableCell>
              </TableRow>
            ) : (
              listings.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {listing.title}
                  </TableCell>
                  <TableCell>{categoryLabels[listing.category]}</TableCell>
                  <TableCell>{formatPrice(listing.price)}</TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {listing.seller_name || listing.seller_email || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[listing.status]} variant="secondary">
                      {listing.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFeatured(listing.id, listing.is_featured)}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          listing.is_featured
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-slate-300"
                        }`}
                      />
                    </Button>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {new Date(listing.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setReviewListing(listing)}
                        title="Review"
                      >
                        <FileSearch className="h-4 w-4 text-blue-600" />
                      </Button>
                      {listing.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedListing(listing);
                              setDialogAction("approve");
                            }}
                            title="Approve"
                          >
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedListing(listing);
                              setDialogAction("reject");
                            }}
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4 text-red-600" />
                          </Button>
                        </>
                      )}
                      {listing.status === "approved" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateListingStatus(listing.id, "unpublished")}
                          title="Unpublish"
                        >
                          <EyeOff className="h-4 w-4 text-slate-600" />
                        </Button>
                      )}
                      {listing.status === "unpublished" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateListingStatus(listing.id, "approved")}
                          title="Republish"
                        >
                          <Eye className="h-4 w-4 text-green-600" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedListing(listing);
                          setDialogAction("delete");
                        }}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={!!dialogAction}
        onOpenChange={() => {
          setDialogAction(null);
          setSelectedListing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogAction === "approve" && "Approve Listing"}
              {dialogAction === "reject" && "Reject Listing"}
              {dialogAction === "delete" && "Delete Listing"}
            </DialogTitle>
            <DialogDescription>
              {dialogAction === "approve" &&
                "This listing will be visible to all users."}
              {dialogAction === "reject" &&
                "This listing will be marked as rejected and hidden from users."}
              {dialogAction === "delete" &&
                "This action cannot be undone. The listing will be permanently deleted."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialogAction(null);
                setSelectedListing(null);
              }}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant={dialogAction === "delete" ? "destructive" : "default"}
              onClick={() => {
                if (!selectedListing) return;
                if (dialogAction === "approve") {
                  updateListingStatus(selectedListing.id, "approved");
                } else if (dialogAction === "reject") {
                  updateListingStatus(selectedListing.id, "rejected");
                } else if (dialogAction === "delete") {
                  deleteListing(selectedListing.id);
                }
              }}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : dialogAction === "approve" ? (
                "Approve"
              ) : dialogAction === "reject" ? (
                "Reject"
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <ListingReviewDialog
        listing={reviewListing}
        open={!!reviewListing}
        onClose={() => setReviewListing(null)}
        onApprove={(id) => {
          updateListingStatus(id, "approved");
          setReviewListing(null);
        }}
        onReject={(id) => {
          updateListingStatus(id, "rejected");
          setReviewListing(null);
        }}
        onDelete={(id) => {
          deleteListing(id);
          setReviewListing(null);
        }}
        onToggleFeatured={(id, current) => {
          toggleFeatured(id, current);
          setReviewListing((prev) => prev ? { ...prev, is_featured: !current } : null);
        }}
        isProcessing={isProcessing}
      />
    </div>
  );
};

export default AdminListings;
