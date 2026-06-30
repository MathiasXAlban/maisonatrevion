import { Link } from "react-router-dom";

const ConciergeFooter = () => (
  <footer className="border-t border-border/30 py-12 px-6 mt-32">
    <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
      <p className="font-serif text-lg tracking-wide">Maison Atrévion</p>
      <div className="flex items-center gap-8 text-xs tracking-[0.25em] uppercase text-foreground/60">
        <Link to="/concierge" className="hover:text-foreground transition-colors">Concierge</Link>
        <Link to="/request" className="hover:text-foreground transition-colors">Request</Link>
        <Link to="/concierge/contact" className="hover:text-foreground transition-colors">Contact</Link>
      </div>
      <p className="text-[10px] tracking-[0.3em] uppercase text-foreground/40">
        © {new Date().getFullYear()} Maison Atrévion
      </p>
    </div>
  </footer>
);

export default ConciergeFooter;
