import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import promoImage from "@/assets/promo-luxury.jpg";

const PromoPopup = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("promo_popup_shown")) return;
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("promo_popup_shown", "true");
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleCTA = () => {
    setOpen(false);
    navigate("/dashboard");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/65"
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <motion.div
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl bg-luxury-ivory shadow-luxe"
            initial={{ opacity: 0, scale: 0.93, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 16 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-20 rounded-full bg-white/80 p-1.5 text-luxury-charcoal/60 backdrop-blur-sm transition-colors hover:text-luxury-charcoal"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Image */}
            <div className="relative h-52 w-full sm:h-64">
              <img
                src={promoImage}
                alt="Luxury watches, automobiles, and real estate"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>

            {/* Content */}
            <div className="px-8 pb-9 pt-7 text-center sm:px-12">
              <h2 className="font-serif text-2xl leading-snug tracking-wide text-luxury-charcoal sm:text-3xl">
                List Your Luxury Assets for Free
              </h2>

              <p className="mx-auto mt-4 max-w-md font-sans text-sm leading-relaxed text-luxury-charcoal/70 sm:text-base">
                While Maison Atrévion is just getting started, you can create
                unlimited listings for luxury vehicles, high-end real estate, and
                fine watches — completely free. No fees, no commissions, just
                curated exposure.
              </p>

              <button
                onClick={handleCTA}
                className="mt-7 inline-block rounded border border-luxury-gold bg-luxury-gold px-10 py-3.5 font-sans text-sm font-medium tracking-luxury text-white transition-all hover:brightness-110"
              >
                Create Your Listing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PromoPopup;
