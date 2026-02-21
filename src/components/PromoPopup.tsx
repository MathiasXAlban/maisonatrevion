import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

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
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <motion.div
            className="relative z-10 mx-4 w-full max-w-md rounded-lg bg-luxury-ivory p-8 shadow-luxe sm:p-10"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 text-luxury-charcoal/50 transition-colors hover:text-luxury-charcoal"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Content */}
            <div className="text-center">
              <h2 className="font-serif text-2xl leading-snug tracking-wide text-luxury-charcoal sm:text-3xl">
                List Your Luxury Assets for Free
              </h2>

              <p className="mt-4 font-sans text-sm leading-relaxed text-luxury-stone sm:text-base">
                While Maison Atrévion is just getting started, you can create
                unlimited listings for luxury vehicles, high-end real estate, and
                fine watches — completely free. No fees, no commissions, just
                curated exposure.
              </p>

              <button
                onClick={handleCTA}
                className="mt-7 inline-block rounded border border-luxury-gold bg-luxury-gold px-8 py-3 font-sans text-sm font-medium tracking-luxury text-white transition-colors hover:bg-luxury-gold-light"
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
