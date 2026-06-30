import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogOut, ChevronDown, Heart, LayoutDashboard, List, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useFavoritesContext } from "@/contexts/FavoritesContext";

interface NavigationProps {
  variant?: "transparent" | "solid";
}

const Navigation = ({ variant = "transparent" }: NavigationProps) => {
  const { user, profile, signOut } = useAuth();
  const { favoriteListings } = useFavoritesContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // In solid mode, always use dark text on light background
  const useDarkText = variant === "solid" || isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Real Estate", href: "/real-estate" },
    { label: "Automobiles", href: "/cars" },
    { label: "Timepieces", href: "/watches" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <nav
        className={`transition-all duration-300 ${
          variant === "solid" || isScrolled
            ? "bg-background/95 backdrop-blur-md border-b border-border/30"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/marketplace" className="flex items-center">
              <span className={`font-serif text-xl tracking-wide transition-colors duration-300 ${useDarkText ? "text-foreground" : "text-white"}`}>
                Maison Atrévion
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-12">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`nav-link luxury-link transition-colors duration-300 ${useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-6">
              {user ? (
                <div
                  className="relative"
                  onMouseEnter={() => setIsUserMenuOpen(true)}
                  onMouseLeave={() => setIsUserMenuOpen(false)}
                >
                  <button
                    className={`flex items-center gap-1.5 nav-link transition-colors duration-300 ${useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"}`}
                  >
                    {profile?.full_name?.split(" ")[0] || "Account"}
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isUserMenuOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 top-full pt-2 w-52 z-50"
                      >
                        <div className="bg-popover border border-border/50 rounded-md shadow-lg py-2">
                          <Link
                            to="/dashboard"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-popover-foreground/80 hover:text-popover-foreground hover:bg-muted/50 transition-colors"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Dashboard
                          </Link>
                          <Link
                            to="/dashboard?tab=favorites"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-popover-foreground/80 hover:text-popover-foreground hover:bg-muted/50 transition-colors"
                          >
                            <Heart className="h-4 w-4" />
                            Favorites
                            {favoriteListings.length > 0 && (
                              <span className="ml-auto text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded-full">
                                {favoriteListings.length}
                              </span>
                            )}
                          </Link>
                          <Link
                            to="/dashboard?tab=my-listings"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-popover-foreground/80 hover:text-popover-foreground hover:bg-muted/50 transition-colors"
                          >
                            <List className="h-4 w-4" />
                            My Listings
                          </Link>
                          <Link
                            to="/dashboard?tab=settings"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-popover-foreground/80 hover:text-popover-foreground hover:bg-muted/50 transition-colors"
                          >
                            <Settings className="h-4 w-4" />
                            Account Settings
                          </Link>
                          <div className="my-1 border-t border-border/30" />
                          <button
                            onClick={() => signOut()}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-popover-foreground/80 hover:text-popover-foreground hover:bg-muted/50 transition-colors"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`nav-link transition-colors duration-300 ${useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"}`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className={`btn-luxury-outline py-2 px-6 transition-colors duration-300 ${useDarkText ? "text-foreground border-foreground/50 hover:bg-foreground hover:text-background" : "text-white border-white/50 hover:bg-white hover:text-primary"}`}
                  >
                    Join
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`lg:hidden p-2 transition-colors duration-300 ${useDarkText ? "text-foreground" : "text-white"}`}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden bg-background border-t border-border/30"
            >
              <div className="container mx-auto px-6 py-8 space-y-6">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className="block nav-link text-foreground/80 hover:text-foreground py-2"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-6 border-t border-border/30 space-y-4">
                  {user ? (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      <Link
                        to="/dashboard?tab=favorites"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        <Heart className="h-4 w-4" />
                        Favorites
                      </Link>
                      <Link
                        to="/dashboard?tab=my-listings"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        <List className="h-4 w-4" />
                        My Listings
                      </Link>
                      <Link
                        to="/dashboard?tab=settings"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        <Settings className="h-4 w-4" />
                        Account Settings
                      </Link>
                      <button
                        onClick={() => { signOut(); setIsOpen(false); }}
                        className="flex items-center gap-3 nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setIsOpen(false)}
                        className="block nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setIsOpen(false)}
                        className="btn-luxury-outline text-foreground inline-block"
                      >
                        Join
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navigation;
