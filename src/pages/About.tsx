import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const values = [
  {
    title: "Authenticity",
    description:
      "Every asset listed on our platform undergoes rigorous verification. We guarantee provenance, condition, and legitimacy so you can acquire with absolute confidence.",
  },
  {
    title: "Discretion",
    description:
      "We understand that our clients value privacy above all. Every transaction, inquiry, and interaction is handled with the utmost confidentiality.",
  },
  {
    title: "Expertise",
    description:
      "Our team of specialists spans real estate, horology, and automotive sectors — each with decades of experience in their respective fields.",
  },
  {
    title: "Stewardship",
    description:
      "We don't simply facilitate transactions. We ensure that exceptional assets find their rightful custodians, preserving legacy for generations.",
  },
];

const milestones = [
  { year: "2018", event: "Founded in Geneva with a focus on rare timepieces" },
  { year: "2019", event: "Expanded into luxury real estate across Europe" },
  { year: "2021", event: "Launched automotive division for collector vehicles" },
  { year: "2023", event: "Surpassed €2.8 billion in total assets listed" },
  { year: "2025", event: "Serving collectors and investors in 42 countries" },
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
                  Maison Atrévion was born from a simple conviction: the world's most
                  remarkable assets deserve a marketplace that reflects their
                  significance. Founded in Geneva in 2018, we set out to create a
                  platform where provenance, quality, and discretion are not merely
                  promised — they are guaranteed.
                </p>
                <p>
                  What began as a curated circle of horological collectors has grown
                  into an international platform spanning luxury real estate,
                  collector automobiles, and rare timepieces. Yet our founding
                  principle remains unchanged — every listing must meet the highest
                  standards of authenticity and craftsmanship.
                </p>
                <p>
                  Today, we serve a global community of collectors, investors, and
                  connoisseurs across 42 countries, united by an appreciation for the
                  exceptional and a commitment to preserving legacy.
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

        {/* Timeline */}
        <section className="py-24 lg:py-32 bg-background">
          <div className="container mx-auto px-6 lg:px-12 max-w-2xl">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="category-label mb-6 text-center"
            >
              Milestones
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-3xl md:text-4xl text-center mb-6"
            >
              A legacy in the making
            </motion.h2>
            <div className="divider-elegant my-8" />

            <div className="mt-16 space-y-10">
              {milestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="flex gap-8 items-baseline"
                >
                  <span className="font-serif text-2xl text-accent shrink-0 w-16">
                    {m.year}
                  </span>
                  <span className="text-muted-foreground leading-relaxed">
                    {m.event}
                  </span>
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
