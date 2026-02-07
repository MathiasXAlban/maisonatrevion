import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import CreateListingForm from "@/components/dashboard/CreateListingForm";
import MyListings from "@/components/dashboard/MyListings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Loader2, Plus, List } from "lucide-react";

const Dashboard = () => {
  const { user, isLoading, session } = useAuth();
  const [activeTab, setActiveTab] = useState("my-listings");
  const [refreshKey, setRefreshKey] = useState(0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return <Navigate to="/login" state={{ from: { pathname: "/dashboard" } }} replace />;
  }

  // Email not verified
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

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />

      <div className="pt-28 pb-16">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your listings</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-8">
              <TabsTrigger value="my-listings" className="gap-2">
                <List className="h-4 w-4" />
                My Listings
              </TabsTrigger>
              <TabsTrigger value="create" className="gap-2">
                <Plus className="h-4 w-4" />
                Create Listing
              </TabsTrigger>
            </TabsList>

            <TabsContent value="my-listings">
              <MyListings key={refreshKey} />
            </TabsContent>

            <TabsContent value="create">
              <CreateListingForm
                onSuccess={() => {
                  setRefreshKey((k) => k + 1);
                }}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
