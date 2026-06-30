import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

const ConciergeNav = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { to: "/concierge", label: "Concierge" },
    { to: "/request", label: "Request" },
    { to: "/concierge/contact", label: "Contact" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <nav
        className={`transition-all duration-300 ${
          scrolled ? "bg-background/95 backdrop-blur-md border-b border-border/30" : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6 lg:px-12 flex items-center justify-between h-20">
          <Link to="/" className="font-serif text-xl tracking-wide text-foreground">
            Maison Atrévion
          </Link>
          <div className="hidden md:flex items-center gap-10">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-xs tracking-[0.25em] uppercase transition-colors ${
                  location.pathname === l.to
                    ? "text-foreground"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <Link
            to="/marketplace"
            className="hidden md:inline-block text-[10px] tracking-[0.3em] uppercase text-foreground/50 hover:text-foreground transition-colors"
          >
            Marketplace →
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default ConciergeNav;
