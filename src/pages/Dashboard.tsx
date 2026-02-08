import { useState, useEffect } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useFavoritesContext } from "@/contexts/FavoritesContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import CreateListingForm from "@/components/dashboard/CreateListingForm";
import RealEstateForm from "@/components/dashboard/RealEstateForm";
import AutomobilesForm from "@/components/dashboard/AutomobilesForm";
import TimepiecesForm from "@/components/dashboard/TimepiecesForm";
import MyListings from "@/components/dashboard/MyListings";
import SellerInquiries from "@/components/dashboard/SellerInquiries";
import AccountSettings from "@/components/dashboard/AccountSettings";
import ListingCard from "@/components/ListingCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Loader2, Plus, List, Home, Car, Watch, MessageSquare, Settings, Heart } from "lucide-react";

const CATEGORY_OPTIONS = [
  { value: "real_estate", label: "Real Estate", icon: Home },
  { value: "automobiles", label: "Automobiles", icon: Car },
  { value: "timepieces", label: "Timepieces", icon: Watch },
];

const Dashboard = () => {
  const { user, isLoading, session } = useAuth();
  const { favoriteListings } = useFavoritesContext();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "my-listings");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) setActiveTab(tab);
  }, [searchParams]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: { pathname: "/dashboard" } }} replace />;
  }

  const emailConfirmed = session?.user?.email_confirmed_at;
  if (!emailConfirmed) {
    return (
      <div className="min-h-screen">
        <Navigation variant="solid" />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-6 lg:px-12 max-w-lg text-center space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-accent" />
            </div>
            <h1 className="font-serif text-3xl text-foreground">Email Verification Required</h1>
            <p className="text-muted-foreground">
              You need to verify your email address before you can create listings.
              Please check your inbox for a confirmation link.
            </p>
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← Return to home
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleSuccess = () => {
    setRefreshKey((k) => k + 1);
  };

  const renderCreateForm = () => {
    if (!selectedCategory) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="font-serif text-2xl text-foreground mb-1">What are you listing?</h2>
            <p className="text-sm text-muted-foreground">Choose a category to get started</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {CATEGORY_OPTIONS.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className="group border border-border/50 bg-card p-8 text-center hover:border-accent/50 hover:bg-accent/5 transition-all duration-200"
                >
                  <Icon className="h-8 w-8 mx-auto mb-4 text-muted-foreground group-hover:text-accent transition-colors" />
                  <span className="font-serif text-lg text-foreground">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (selectedCategory === "real_estate") {
      return (
        <div>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block"
          >
            ← Change category
          </button>
          <RealEstateForm onSuccess={handleSuccess} />
        </div>
      );
    }

    if (selectedCategory === "automobiles") {
      return (
        <div>
          <button type="button" onClick={() => setSelectedCategory(null)} className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block">← Change category</button>
          <AutomobilesForm onSuccess={handleSuccess} />
        </div>
      );
    }

    // Timepieces
    return (
      <div>
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block"
        >
          ← Change category
        </button>
        <TimepiecesForm onSuccess={handleSuccess} />
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

      <div className="pt-28 pb-16">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your listings</p>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); if (v === "create") setSelectedCategory(null); }}>
            <TabsList className="mb-8">
              <TabsTrigger value="my-listings" className="gap-2">
                <List className="h-4 w-4" />
                My Listings
              </TabsTrigger>
              <TabsTrigger value="create" className="gap-2">
                <Plus className="h-4 w-4" />
                Create Listing
              </TabsTrigger>
              <TabsTrigger value="favorites" className="gap-2">
                <Heart className="h-4 w-4" />
                Favorites
              </TabsTrigger>
              <TabsTrigger value="inquiries" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Inquiries
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="my-listings">
              <MyListings key={refreshKey} />
            </TabsContent>

            <TabsContent value="create">
              {renderCreateForm()}
            </TabsContent>

            <TabsContent value="favorites">
              {favoriteListings.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <Heart className="h-12 w-12 mx-auto text-muted-foreground/30" />
                  <h3 className="font-serif text-xl text-foreground">No favorites yet</h3>
                  <p className="text-sm text-muted-foreground">Browse listings and save the ones you love.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteListings.map((fav) => (
                    <ListingCard
                      key={fav.id}
                      id={fav.id}
                      title={fav.title}
                      category={fav.category}
                      price={fav.price ? `${fav.currency || "$"}${fav.price.toLocaleString()}` : "Price on Request"}
                      location={fav.location || undefined}
                      image={fav.images?.[0] || "/placeholder.svg"}
                      href={`/listing/${fav.id}`}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="inquiries">
              <SellerInquiries />
            </TabsContent>

            <TabsContent value="settings">
              <AccountSettings />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
