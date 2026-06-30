import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import hubImage from "@/assets/hub-luxury.jpg";

const ConciergeHome = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ConciergeNav />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={hubImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-luxury-charcoal/75" />
        </div>
        <div className="relative z-10 container mx-auto px-6 text-center text-luxury-ivory">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-[10px] md:text-xs tracking-[0.4em] uppercase text-luxury-ivory/60 mb-6"
          >
            Maison Atrévion
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="font-serif text-4xl md:text-6xl lg:text-7xl leading-tight max-w-4xl mx-auto mb-8"
          >
            Private Luxury Sourcing<br />& Concierge
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-luxury-ivory/75 font-light text-base md:text-lg max-w-xl mx-auto mb-12"
          >
            We source exceptional vehicles, timepieces, and real estate through a discreet global private network.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link
              to="/request"
              className="inline-block px-10 py-4 bg-luxury-ivory text-luxury-charcoal text-xs tracking-[0.3em] uppercase hover:bg-luxury-gold transition-colors duration-500"
            >
              Request Private Sourcing
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-24 md:py-32 px-6">
        <div className="container mx-auto max-w-5xl">
          <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 text-center mb-4">Our Domain</p>
          <h2 className="font-serif text-3xl md:text-5xl text-center mb-16">A curated trinity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
            {[
              { title: "Luxury Automobiles", desc: "Ferrari, Lamborghini, Porsche, Rolls-Royce, and rare collector vehicles." },
              { title: "Fine Timepieces", desc: "Rolex, Patek Philippe, Audemars Piguet, and discontinued references." },
              { title: "Distinguished Estates", desc: "Private residences, villas, and trophy properties across global capitals." },
            ].map((p) => (
              <div key={p.title} className="text-center">
                <div className="w-8 h-px bg-luxury-gold mx-auto mb-6" />
                <h3 className="font-serif text-xl md:text-2xl mb-4">{p.title}</h3>
                <p className="text-foreground/65 font-light text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ConciergeFooter />
    </div>
  );
};

export default ConciergeHome;
