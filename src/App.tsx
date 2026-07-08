import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import { AuthProvider } from "@/contexts/AuthContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import Index from "./pages/Index";
import Hub from "./pages/Hub";
import ConciergePage from "./pages/concierge/ConciergePage";
import ConciergeContact from "./pages/concierge/ConciergeContact";
import RequestForm from "./pages/concierge/RequestForm";
import RealEstate from "./pages/RealEstate";
import RealEstateCountry from "./pages/RealEstateCountry";
import Cars from "./pages/Cars";
import CarBrand from "./pages/CarBrand";
import Watches from "./pages/Watches";
import WatchBrand from "./pages/WatchBrand";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ChangeEmail from "./pages/ChangeEmail";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ListingDetail from "./pages/ListingDetail";
import Collections from "./pages/Collections";
import HelpCenter from "./pages/HelpCenter";
import Policies from "./pages/Policies";

// Admin imports
import AdminRoute from "@/components/admin/AdminRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminListings from "@/pages/admin/AdminListings";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminContactInquiries from "@/pages/admin/AdminContactInquiries";
import AdminInquiries from "@/pages/admin/AdminInquiries";
import AdminReportedListings from "@/pages/admin/AdminReportedListings";
import AdminConciergeRequests from "@/pages/admin/AdminConciergeRequests";
import AdminConciergeInquiries from "@/pages/admin/AdminConciergeInquiries";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CurrencyProvider>
      <FavoritesProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Hub />} />
            <Route path="/marketplace" element={<Index />} />
            <Route path="/concierge" element={<ConciergePage />} />
            <Route path="/concierge/contact" element={<ConciergeContact />} />
            <Route path="/request" element={<RequestForm />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/real-estate" element={<RealEstate />} />
            <Route path="/real-estate/:country" element={<RealEstateCountry />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/cars/:brand" element={<CarBrand />} />
            <Route path="/watches" element={<Watches />} />
            <Route path="/watches/:brand" element={<WatchBrand />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/signup" element={<Auth mode="signup" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/change-email" element={<ChangeEmail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminDashboard />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/listings"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminListings />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminUsers />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminSettings />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/contact-inquiries"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminContactInquiries />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/listing-inquiries"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminInquiries />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            
            <Route
              path="/admin/reported-listings"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminReportedListings />
                  </AdminLayout>
                </AdminRoute>
              }
            />
            
            <Route
              path="/admin/concierge-requests"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminConciergeRequests />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/concierge-inquiries"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminConciergeInquiries />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </FavoritesProvider>
      </CurrencyProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
