import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import hubImage from "@/assets/hub-luxury.jpg";

const Hub = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-luxury-charcoal text-luxury-ivory">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={hubImage}
          alt="Maison Atrévion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-luxury-charcoal/70" />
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
          className="font-serif text-3xl md:text-5xl lg:text-6xl text-center max-w-3xl leading-tight mb-4"
        >
          Two Worlds. One Maison.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-luxury-ivory/70 text-sm md:text-base font-light text-center max-w-xl mb-14 md:mb-20"
        >
          Choose your entrance into Maison Atrévion.
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 w-full max-w-5xl">
          {[
            {
              to: "/concierge",
              eyebrow: "By Invitation",
              title: "Private Concierge",
              desc: "Bespoke sourcing of exceptional vehicles, timepieces, and estates through our private global network.",
              cta: "Enter the Concierge",
            },
            {
              to: "/marketplace",
              eyebrow: "Curated Inventory",
              title: "Luxury Marketplace",
              desc: "Browse a refined selection of properties, automobiles, and timepieces from vetted owners worldwide.",
              cta: "Enter the Marketplace",
            },
          ].map((opt, i) => (
            <motion.div
              key={opt.to}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 + i * 0.15 }}
            >
              <Link
                to={opt.to}
                className="group block h-full p-8 md:p-12 border border-luxury-ivory/15 hover:border-luxury-gold/60 bg-luxury-charcoal/40 backdrop-blur-sm transition-all duration-500"
              >
                <p className="text-[10px] tracking-[0.3em] uppercase text-luxury-gold mb-6">
                  {opt.eyebrow}
                </p>
                <h2 className="font-serif text-2xl md:text-4xl mb-5 text-luxury-ivory">
                  {opt.title}
                </h2>
                <p className="text-luxury-ivory/65 font-light text-sm md:text-base leading-relaxed mb-10 min-h-[5rem]">
                  {opt.desc}
                </p>
                <span className="inline-flex items-center gap-3 text-xs md:text-sm tracking-[0.2em] uppercase text-luxury-ivory/80 group-hover:text-luxury-gold transition-colors">
                  {opt.cta}
                  <span className="w-8 h-px bg-current transition-all duration-500 group-hover:w-14" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="relative z-10 pb-8 text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-luxury-ivory/40">
          Not built to trend. Built to endure.
        </p>
      </div>
    </div>
  );
};

export default Hub;
