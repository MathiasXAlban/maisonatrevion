import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useFavoritesContext } from "@/contexts/FavoritesContext";
import FavoritesDropdown from "@/components/FavoritesDropdown";

interface NavigationProps {
  variant?: "transparent" | "solid";
}

const Navigation = ({ variant = "transparent" }: NavigationProps) => {
  const { user, signOut } = useAuth();
  const { favoriteListings } = useFavoritesContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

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
            <Link to="/" className="flex items-center">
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
              {user && (
                <FavoritesDropdown favorites={favoriteListings} useDarkText={useDarkText} />
              )}
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className={`nav-link transition-colors duration-300 ${useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"}`}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className={`nav-link flex items-center gap-2 transition-colors duration-300 ${useDarkText ? "text-foreground/80 hover:text-foreground" : "text-white/80 hover:text-white"}`}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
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
                        className="block nav-link text-foreground/80 hover:text-foreground py-2"
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={() => { signOut(); setIsOpen(false); }}
                        className="block nav-link text-foreground/80 hover:text-foreground py-2"
                      >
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
