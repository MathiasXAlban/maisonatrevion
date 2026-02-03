import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-estate.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Luxury Mediterranean estate at sunset"
          className="w-full h-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 lg:px-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="max-w-4xl mx-auto"
        >
          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-luxury-ivory/70 text-xs uppercase tracking-[0.3em] mb-8"
          >
            Curated Excellence Since 2024
          </motion.p>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-serif text-4xl md:text-5xl lg:text-7xl text-luxury-ivory leading-tight mb-8"
          >
            Where Extraordinary
            <br />
            Finds Its Home
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="text-luxury-ivory/80 text-lg md:text-xl font-light max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            The preeminent marketplace for distinguished estates, rare automobiles, 
            exceptional timepieces, and coveted collectibles.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/real-estate"
              className="btn-luxury bg-luxury-ivory text-luxury-charcoal border-luxury-ivory hover:bg-transparent hover:text-luxury-ivory"
            >
              Explore Collection
            </Link>
            <Link
              to="/signup"
              className="btn-luxury bg-transparent text-luxury-ivory border-luxury-ivory/40 hover:border-luxury-ivory"
            >
              Become a Member
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2"
        >
          <div className="flex flex-col items-center text-luxury-ivory/50">
            <span className="text-xs uppercase tracking-[0.2em] mb-4">Scroll</span>
            <div className="w-px h-12 bg-gradient-to-b from-luxury-ivory/50 to-transparent" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
