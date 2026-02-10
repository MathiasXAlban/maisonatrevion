import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const CTASection = () => {
  const { user } = useAuth();
  return (
    <section className="py-24 lg:py-32 bg-primary text-primary-foreground">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-primary-foreground/50 mb-6"
          >
            Become a Member
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl md:text-4xl lg:text-5xl leading-tight mb-8"
          >
            Ready to List Your
            <br />
            Exceptional Asset?
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg text-primary-foreground/70 leading-relaxed mb-10 max-w-xl mx-auto"
          >
            Join our exclusive community of collectors and sellers. 
            Our team of specialists will guide you through every step of the process.
          </motion.p>

          {user ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/dashboard?tab=create"
                className="btn-luxury bg-primary-foreground text-primary border-primary-foreground hover:bg-transparent hover:text-primary-foreground"
              >
                Create Listing
              </Link>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/signup"
                className="btn-luxury bg-primary-foreground text-primary border-primary-foreground hover:bg-transparent hover:text-primary-foreground"
              >
                Create Account
              </Link>
              <Link
                to="/contact"
                className="btn-luxury bg-transparent text-primary-foreground border-primary-foreground/30 hover:border-primary-foreground"
              >
                Contact Us
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CTASection;
