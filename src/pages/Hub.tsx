import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import hubImage from "@/assets/hub-luxury.jpg";

const Hub = () => {
  const [showScroll, setShowScroll] = useState(true);

  useEffect(() => {
    const onScroll = () => setShowScroll(window.scrollY < 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-luxury-charcoal text-luxury-ivory">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={hubImage}
          alt="Maison Atrévion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-luxury-charcoal/75" />
      </div>

      {/* Brand mark */}
      <div className="relative z-10 pt-10 md:pt-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-[10px] md:text-xs tracking-[0.4em] uppercase text-luxury-ivory/60">
            Maison Atrévion
          </p>
          <div className="w-10 h-px bg-luxury-gold/60 mx-auto mt-4" />
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-24 md:py-32">

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="font-serif text-3xl md:text-5xl lg:text-6xl text-center max-w-4xl leading-tight mb-6"
        >
          Private Luxury Sourcing<br className="hidden md:block" /> & Curated Marketplace
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-luxury-ivory/65 text-sm md:text-base font-light text-center max-w-2xl leading-relaxed mb-4"
        >
          Maison Atrévion is a dual-world luxury house. On one side, a curated marketplace where the world's finest dealers and private owners present exceptional automobiles, timepieces, real estate — and soon, yachts, private jets, and helicopters. On the other, a wholly private concierge that sources, arranges, and delivers every dimension of the luxury experience: rare vehicles for sale or hire, collector watches, distinguished residences to rent or acquire, yacht charters, bespoke travel, and far beyond.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.55 }}
          className="text-luxury-ivory/45 text-xs md:text-sm font-light text-center max-w-xl leading-relaxed mb-14 md:mb-20"
        >
          Two entrances. One standard of excellence.
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 w-full max-w-5xl">

          {/* Private Concierge — active */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link
              to="/concierge"
              className="group block h-full p-8 md:p-12 border border-luxury-ivory/15 hover:border-luxury-gold/60 bg-luxury-charcoal/40 backdrop-blur-sm transition-all duration-500"
            >
              <p className="text-[10px] tracking-[0.3em] uppercase text-luxury-gold mb-6">
                By Invitation
              </p>
              <h2 className="font-serif text-2xl md:text-4xl mb-5 text-luxury-ivory">
                Private Concierge
              </h2>
              <p className="text-luxury-ivory/65 font-light text-sm md:text-base leading-relaxed mb-10 min-h-[6rem]">
                Our private advisory arm handles every dimension of luxury acquisition and experience — rare vehicles for purchase or hire, collector timepieces, property rental and acquisition, yacht charters, bespoke travel, weddings, and any request that demands the exceptional.
              </p>
              <span className="inline-flex items-center gap-3 text-xs md:text-sm tracking-[0.2em] uppercase text-luxury-ivory/80 group-hover:text-luxury-gold transition-colors">
                Enter the Concierge
                <span className="w-8 h-px bg-current transition-all duration-500 group-hover:w-14" />
              </span>
            </Link>
          </motion.div>

          {/* Luxury Marketplace — coming soon */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75 }}
          >
            <div className="relative block h-full p-8 md:p-12 border border-luxury-ivory/8 bg-luxury-charcoal/25 backdrop-blur-sm cursor-default select-none">
              {/* Coming Soon badge */}
              <span className="absolute top-6 right-6 text-[9px] tracking-[0.3em] uppercase text-luxury-gold/80 border border-luxury-gold/30 px-3 py-1">
                Coming Soon
              </span>

              <p className="text-[10px] tracking-[0.3em] uppercase text-luxury-gold/50 mb-6">
                Curated Inventory
              </p>
              <h2 className="font-serif text-2xl md:text-4xl mb-5 text-luxury-ivory/50">
                Luxury Marketplace
              </h2>
              <p className="text-luxury-ivory/40 font-light text-sm md:text-base leading-relaxed mb-10 min-h-[6rem]">
                A refined platform where vetted dealers and private owners present exceptional automobiles, timepieces, and real estate — with yachts, private jets, and helicopters to follow. Every listing curated, every seller verified.
              </p>
              <span className="inline-flex items-center gap-3 text-xs md:text-sm tracking-[0.2em] uppercase text-luxury-ivory/30">
                Coming Soon
                <span className="w-8 h-px bg-current" />
              </span>
            </div>
          </motion.div>

        </div>
      </div>

      <div className="relative z-10 pb-8 text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-luxury-ivory/30">
          Not built to trend. Built to endure.
        </p>
      </div>

      {/* Scroll indicator */}
      <AnimatePresence>
        {showScroll && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 1.4 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none"
          >
            <p className="text-[9px] tracking-[0.4em] uppercase text-luxury-ivory/40">Scroll</p>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="h-4 w-4 text-luxury-ivory/40" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Hub;
