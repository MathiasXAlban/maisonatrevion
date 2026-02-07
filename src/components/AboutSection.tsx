import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const AboutSection = () => {
  const [stats, setStats] = useState({ totalValue: 0, activeListings: 0, countries: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabase
        .from("listings")
        .select("price, location")
        .in("status", ["approved", "active", "under_offer", "reserved", "sold"]);

      if (data) {
        const totalValue = data.reduce((sum, l) => sum + (l.price || 0), 0);
        const uniqueCountries = new Set(
          data
            .map((l) => l.location?.split(",").pop()?.trim())
            .filter(Boolean)
        );
        setStats({
          totalValue,
          activeListings: data.length,
          countries: uniqueCountries.size,
        });
      }
    };
    fetchStats();
  }, []);

  const formatValue = (val: number) => {
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B+`;
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M+`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K+`;
    return `$${val}`;
  };

  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="category-label mb-6"
          >
            Our Philosophy
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl md:text-4xl lg:text-5xl leading-tight mb-8"
          >
            We believe that exceptional assets
            <br className="hidden md:block" />
            deserve exceptional stewardship.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="divider-elegant my-8"
          />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-2xl mx-auto"
          >
            Maison Atrévion connects discerning collectors with the world's most 
            extraordinary properties, vehicles, timepieces, and collectibles. Our 
            rigorous vetting process ensures that every listing meets the highest 
            standards of authenticity, provenance, and quality.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            <Link
              to="/about"
              className="btn-luxury-outline text-foreground"
            >
              Learn More
            </Link>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="grid grid-cols-3 gap-8 lg:gap-12 mt-20 lg:mt-24 pt-16 border-t border-border"
        >
          {[
            { value: formatValue(stats.totalValue), label: "Total Value Listed" },
            { value: `${stats.activeListings}+`, label: "Active Listings" },
            { value: String(stats.countries), label: "Countries Represented" },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <p className="font-serif text-3xl lg:text-4xl mb-2">{stat.value}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
