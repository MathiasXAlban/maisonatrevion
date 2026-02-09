import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const values = [
  {
    title: "Curation",
    description:
      "Every asset featured on Maison Atrévion is carefully reviewed and selectively approved. We prioritize rarity, quality, and relevance to ensure a refined and intentional collection.",
  },
  {
    title: "Privacy",
    description:
      "The platform is designed for private exploration and controlled visibility. Buyers and sellers engage without noise, pressure, or unnecessary exposure.",
  },
  {
    title: "Integrity",
    description:
      "Accuracy and authenticity are fundamental to everything we present. Misrepresentation, counterfeits, and misleading information have no place on the platform.",
  },
  {
    title: "Permanence",
    description:
      "Maison Atrévion is built with a long-term perspective. We focus on enduring credibility, timeless presentation, and trust that compounds over time.",
  },
];

const About = () => {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero */}
      <section className="relative pt-32 pb-24 lg:pt-44 lg:pb-32 bg-primary text-primary-foreground">
        <div className="container mx-auto px-6 lg:px-12">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-primary-foreground/50 font-sans font-medium mb-6"
          >
            About Maison Atrévion
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight max-w-3xl"
          >
            Where exceptional assets
            <br className="hidden md:block" />
            meet discerning stewardship.
          </motion.h1>
        </div>
      </section>

      <main>
        {/* Story */}
        <section className="py-24 lg:py-32 bg-background">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="max-w-3xl mx-auto">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="category-label mb-6"
              >
                About Maison Atrévion
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="space-y-6 text-muted-foreground leading-relaxed text-lg"
              >
                <p>
                  Maison Atrévion is a curated discovery platform for exceptional assets.
                </p>
                <p>
                  The platform exists to bring clarity and structure to the luxury space, where high-value
                  properties, vehicles, and timepieces are often fragmented across private networks, small
                  agencies, and informal channels.
                </p>
                <p>
                  Rather than operating as a marketplace or intermediary, Maison Atrévion functions as a
                  presentation and exposure layer. Assets are showcased with restraint and editorial focus,
                  allowing serious buyers to discover opportunities and sellers to gain visibility without
                  noise or pressure.
                </p>
                <p>
                  Every listing is reviewed before publication.
                  <br />
                  Quality, accuracy, and relevance take priority over volume.
                </p>
                <p>
                  Maison Atrévion does not participate in transactions, negotiations, or payments. All
                  exchanges take place directly between buyers and sellers, preserving independence,
                  discretion, and control on both sides.
                </p>
                <p>
                  The platform is designed with a long-term perspective. Calm design, selective inclusion,
                  and clear standards ensure that Maison Atrévion remains credible, trusted, and
                  intentionally limited.
                </p>
                <p className="italic">
                  It is not built to trend.
                  <br />
                  It is built to endure.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-24 lg:py-32 bg-secondary">
          <div className="container mx-auto px-6 lg:px-12">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="category-label mb-6 text-center"
            >
              Our Values
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-3xl md:text-4xl text-center mb-6"
            >
              The pillars of our practice
            </motion.h2>
            <div className="divider-elegant my-8" />

            <div className="grid md:grid-cols-2 gap-12 lg:gap-16 mt-16 max-w-4xl mx-auto">
              {values.map((value, i) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                >
                  <h3 className="font-serif text-xl mb-3">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
