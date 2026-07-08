import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  MessageSquare,
  Mail,
  Flag,
  Store,
  ConciergeBell,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AdminLayoutProps {
  children: React.ReactNode;
}

type Section = "marketplace" | "concierge";

const marketplaceNav = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Listings", href: "/admin/listings", icon: Package },
  { name: "Listing Inquiries", href: "/admin/listing-inquiries", icon: MessageSquare },
  { name: "Contact Inquiries", href: "/admin/contact-inquiries", icon: Mail },
  { name: "Reported Listings", href: "/admin/reported-listings", icon: Flag },
];

const conciergeNav: { name: string; href: string; icon: React.ElementType }[] = [
  { name: "Requests", href: "/admin/concierge-requests", icon: ClipboardList },
  { name: "Inquiries", href: "/admin/concierge-inquiries", icon: Mail },
];

const globalNav = [
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

const marketplacePaths = marketplaceNav.map((n) => n.href);
const conciergePaths = conciergeNav.map((n) => n.href);

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const detectSection = (pathname: string): Section => {
    if (conciergePaths.some((p) => pathname.startsWith(p))) return "concierge";
    if (marketplacePaths.some((p) => pathname === p || pathname.startsWith(p + "/"))) return "marketplace";
    return "marketplace";
  };

  const [activeSection, setActiveSection] = useState<Section>(() =>
    detectSection(location.pathname)
  );

  useEffect(() => {
    const detected = detectSection(location.pathname);
    if (conciergePaths.length > 0 || marketplacePaths.some((p) => location.pathname === p || location.pathname.startsWith(p + "/"))) {
      setActiveSection(detected);
    }
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const activeNav = activeSection === "marketplace" ? marketplaceNav : conciergeNav;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 transform transition-transform duration-200 lg:translate-x-0 flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <span className="text-lg font-semibold text-white">Admin Panel</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section toggle */}
        <div className="px-4 pt-5 pb-4 border-b border-slate-800 shrink-0">
          <p className="text-[10px] tracking-widest uppercase text-slate-500 mb-3 px-1">Section</p>
          <div className="flex rounded-lg overflow-hidden border border-slate-700">
            <button
              onClick={() => setActiveSection("marketplace")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors",
                activeSection === "marketplace"
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <Store className="h-3.5 w-3.5" />
              Marketplace
            </button>
            <button
              onClick={() => setActiveSection("concierge")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors border-l border-slate-700",
                activeSection === "concierge"
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <ConciergeBell className="h-3.5 w-3.5" />
              Concierge
            </button>
          </div>
        </div>

        {/* Section nav */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {activeNav.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <ConciergeBell className="h-8 w-8 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No pages yet</p>
              <p className="text-xs text-slate-600 mt-1">Concierge pages will appear here.</p>
            </div>
          ) : (
            activeNav.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {item.name}
                </Link>
              );
            })
          )}
        </nav>

        {/* Global nav + sign out */}
        <div className="shrink-0 border-t border-slate-800">
          <div className="px-4 pt-3 pb-2 space-y-1">
            <p className="text-[10px] tracking-widest uppercase text-slate-500 px-3 mb-2">General</p>
            {globalNav.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </div>
          <div className="px-4 pb-4 pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800"
              onClick={handleSignOut}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center px-4 lg:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                  <span className="text-sm font-medium text-slate-600">
                    {profile?.email?.charAt(0).toUpperCase() || "A"}
                  </span>
                </div>
                <span className="hidden sm:inline text-sm font-medium">
                  {profile?.full_name || profile?.email || "Admin"}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
