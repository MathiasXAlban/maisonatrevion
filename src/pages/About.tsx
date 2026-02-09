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
                Our Story
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="space-y-6 text-muted-foreground leading-relaxed text-lg"
              >
                <p>
                  Maison Atrévion was founded on a clear and uncompromising belief: the world's most
                  exceptional assets require more than visibility — they require stewardship. Established
                  in Geneva in 2018, the heart of European private wealth and horological excellence, our
                  platform was created to set a higher standard for how rare and valuable assets are
                  presented, exchanged, and preserved.
                </p>
                <p>
                  What began as a discreet network of seasoned watch collectors quickly evolved into
                  something larger. As trust grew, so did demand — not for volume, but for access. Access
                  to opportunities defined by provenance, authenticity, and long-term value. This natural
                  expansion led Maison Atrévion beyond horology into luxury real estate, collector
                  automobiles, and other tangible assets where heritage and craftsmanship are inseparable
                  from worth.
                </p>
                <p>
                  Every listing on Maison Atrévion is selected through a rigorous vetting process.
                  Authenticity is verified, provenance is examined, and quality is non-negotiable. We do
                  not operate as a traditional marketplace; we curate. Discretion, precision, and integrity
                  guide every transaction, ensuring confidence for both buyers and sellers.
                </p>
                <p>
                  Today, Maison Atrévion serves a global community of collectors, investors, and
                  connoisseurs across 42 countries. While our reach is international, our philosophy
                  remains personal — to protect legacy, facilitate meaningful acquisitions, and provide a
                  trusted environment for those who value the exceptional over the ordinary.
                </p>
                <p className="italic">
                  At Maison Atrévion, assets are not merely traded. They are entrusted.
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
