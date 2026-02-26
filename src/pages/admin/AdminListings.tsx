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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ListingReviewDialog from "@/components/admin/ListingReviewDialog";
import RealEstateForm from "@/components/dashboard/RealEstateForm";
import AutomobilesForm from "@/components/dashboard/AutomobilesForm";
import TimepiecesForm from "@/components/dashboard/TimepiecesForm";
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
  Plus,
  Edit2,
  ArrowLeft,
  ExternalLink,
  Home,
  Car,
  Watch,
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
  active: "bg-emerald-100 text-emerald-800",
  rejected: "bg-destructive/10 text-destructive",
  declined: "bg-destructive/10 text-destructive",
  unpublished: "bg-muted text-muted-foreground",
  draft: "bg-secondary text-secondary-foreground",
  under_offer: "bg-blue-100 text-blue-800",
  reserved: "bg-purple-100 text-purple-800",
  sold: "bg-muted text-muted-foreground",
};

const categoryLabels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  timepieces: "Timepieces",
};

const allStatuses = [
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "under_offer", label: "Under Offer" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
  { value: "unpublished", label: "Unpublished" },
];

type ViewMode = "list" | "create" | "edit";

const AdminListings = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("real_estate");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [dialogAction, setDialogAction] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reviewListing, setReviewListing] = useState<Listing | null>(null);

  // Create/Edit state
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [createCategory, setCreateCategory] = useState<string>("");
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const userFilter = searchParams.get("user");
  const userNameFilter = searchParams.get("userName");

  // Initialize filter from URL params
  useEffect(() => {
    const urlStatus = searchParams.get("status");
    if (urlStatus) {
      setStatusFilter(urlStatus);
    }
  }, [searchParams]);

  const clearUserFilter = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("user");
    newParams.delete("userName");
    setSearchParams(newParams);
  };

  const fetchListings = async () => {
    try {
      let query = supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (userFilter) {
        query = query.eq("user_id", userFilter);
      }

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const { data: listingsData, error: listingsError } = await query;

      if (listingsError) throw listingsError;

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
  }, [statusFilter, searchQuery, userFilter]);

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
        description: `Listing status set to ${status}`,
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

  const formatPrice = (price: number | null, metadata?: Record<string, any> | null) => {
    if (!price) return "—";
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
    if (metadata?.listing_type === "For rent") return `${formatted}/mo`;
    return formatted;
  };

  const handleStartCreate = (category: string) => {
    setCreateCategory(category);
    setViewMode("create");
  };

  const handleStartEdit = (listing: Listing) => {
    setEditingListing(listing);
    setViewMode("edit");
  };

  const handleFormSuccess = () => {
    fetchListings();
  };

  const handleBackToList = () => {
    setViewMode("list");
    setCreateCategory("");
    setEditingListing(null);
  };

  // Render create/edit form
  if (viewMode === "create" || viewMode === "edit") {
    const category = viewMode === "create" ? createCategory : editingListing?.category;
    const FormComponent = category === "real_estate" ? RealEstateForm
      : category === "automobiles" ? AutomobilesForm
      : TimepiecesForm;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBackToList}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Listings
          </Button>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {viewMode === "create" ? "Create Listing" : "Edit Listing"}
          </h1>
          <p className="text-slate-500 mt-1">
            {viewMode === "create"
              ? `New ${categoryLabels[category!]} listing — will be published immediately.`
              : `Editing: ${editingListing?.title}`}
          </p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <FormComponent
            onSuccess={handleFormSuccess}
            editingListing={viewMode === "edit" ? editingListing : undefined}
            onCancelEdit={handleBackToList}
            isAdminMode
          />
        </div>
      </div>
    );
  }

  // Category selection for create
  if (viewMode === "list" && createCategory === "__selecting__") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setCreateCategory("")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Listings
          </Button>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create Listing</h1>
          <p className="text-slate-500 mt-1">Select a category to get started</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(categoryLabels).map(([value, label]) => (
            <button
              key={value}
              onClick={() => handleStartCreate(value)}
              className="bg-white border rounded-lg p-6 text-left hover:border-slate-400 transition-colors"
            >
              <h3 className="font-semibold text-slate-900">{label}</h3>
              <p className="text-sm text-slate-500 mt-1">Create a new {label.toLowerCase()} listing</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Listings</h1>
          <p className="text-slate-500 mt-1">Manage marketplace listings</p>
        </div>
        <Button onClick={() => setCreateCategory("__selecting__")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Listing
        </Button>
      </div>

      {/* User filter banner */}
      {userFilter && (
        <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
          <p className="text-sm text-blue-800">
            Showing listings for <span className="font-semibold">{userNameFilter ? decodeURIComponent(userNameFilter) : userFilter}</span>
          </p>
          <Button variant="outline" size="sm" onClick={clearUserFilter}>
            Show all
          </Button>
        </div>
      )}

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
            {allStatuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="real_estate" className="gap-2">
            <Home className="h-4 w-4" />
            Real Estate
            <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">
              {listings.filter((l) => l.category === "real_estate").length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="automobiles" className="gap-2">
            <Car className="h-4 w-4" />
            Automobiles
            <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">
              {listings.filter((l) => l.category === "automobiles").length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="timepieces" className="gap-2">
            <Watch className="h-4 w-4" />
            Timepieces
            <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">
              {listings.filter((l) => l.category === "timepieces").length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {["real_estate", "automobiles", "timepieces"].map((cat) => {
          const catListings = listings.filter((l) => l.category === cat);
          return (
            <TabsContent key={cat} value={cat}>
              <div className="bg-white rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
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
                        <TableCell colSpan={7} className="text-center py-8">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                        </TableCell>
                      </TableRow>
                    ) : catListings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                          No {categoryLabels[cat]?.toLowerCase()} listings found
                        </TableCell>
                      </TableRow>
                    ) : (
                      catListings.map((listing) => (
                        <TableRow key={listing.id}>
                          <TableCell className="font-medium max-w-xs truncate">
                            {listing.title}
                          </TableCell>
                          <TableCell>{formatPrice(listing.price, listing.metadata)}</TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {listing.seller_name || listing.seller_email || "—"}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={listing.status}
                              onValueChange={(val) => updateListingStatus(listing.id, val)}
                            >
                              <SelectTrigger className="w-32 h-7 text-xs">
                                <Badge className={statusColors[listing.status] || "bg-secondary"} variant="secondary">
                                  {listing.status}
                                </Badge>
                              </SelectTrigger>
                              <SelectContent>
                                {allStatuses.map((s) => (
                                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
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
                              {listing.status !== "approved" && listing.status !== "active" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateListingStatus(listing.id, "approved")}
                                  title="Approve"
                                >
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                </Button>
                              )}
                              {listing.status !== "rejected" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateListingStatus(listing.id, "rejected")}
                                  title="Reject"
                                >
                                  <XCircle className="h-4 w-4 text-red-600" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setReviewListing(listing)}
                                title="Review"
                              >
                                <FileSearch className="h-4 w-4 text-blue-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                title="View listing"
                              >
                                <a href={`/listing/${listing.id}`} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4 text-slate-600" />
                                </a>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStartEdit(listing)}
                                title="Edit"
                              >
                                <Edit2 className="h-4 w-4 text-slate-600" />
                              </Button>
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
            </TabsContent>
          );
        })}
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={dialogAction === "delete"}
        onOpenChange={() => {
          setDialogAction(null);
          setSelectedListing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Listing</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The listing will be permanently deleted.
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
              variant="destructive"
              onClick={() => {
                if (selectedListing) deleteListing(selectedListing.id);
              }}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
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
