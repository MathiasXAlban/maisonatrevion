import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import hubImage from "@/assets/hub-luxury.jpg";

const steps = [
  {
    n: "01",
    title: "Submit Your Brief",
    desc: "Tell us what you are seeking — a marque, a reference, a destination, an experience. The more detail you share, the better we can serve you.",
  },
  {
    n: "02",
    title: "We Engage Our Network",
    desc: "Our advisors reach into a global network of owners, dealers, brokers, and specialists — quietly, discreetly, and without disclosure of your identity.",
  },
  {
    n: "03",
    title: "A Curated Response",
    desc: "You receive a hand-picked shortlist, presented with everything you need to make a confident, informed decision.",
  },
  {
    n: "04",
    title: "Arranged End to End",
    desc: "We manage every detail — negotiation, logistics, acquisition or booking — so you never have to.",
  },
];

const pillars = [
  {
    title: "Luxury Automobiles",
    desc: "Ferrari, Lamborghini, Rolls-Royce, Porsche, and rare collector vehicles sourced privately across global networks.",
  },
  {
    title: "Fine Timepieces",
    desc: "Patek Philippe, Rolex, Audemars Piguet, Richard Mille, and discontinued references tracked through our collector community.",
  },
  {
    title: "Distinguished Estates",
    desc: "Private residences, trophy villas, and sought-after properties — for acquisition or rental — across global capitals and coastlines.",
  },
  {
    title: "Yachts & Charter",
    desc: "Motor yachts, sailing vessels, and superyachts for purchase or private charter, from the Mediterranean to the Caribbean.",
  },
  {
    title: "Private Aviation",
    desc: "Jet and helicopter charters arranged with complete discretion — any destination, any timeline, any configuration.",
  },
  {
    title: "Travel & Lifestyle",
    desc: "Private villa stays, bespoke travel itineraries, honeymoons, wedding destinations, and curated experiences beyond the public reach.",
  },
];

const ConciergePage = () => (
  <div className="min-h-screen bg-background text-foreground">
    <ConciergeNav />

    {/* Hero */}
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={hubImage} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-luxury-charcoal/75" />
      </div>
      <div className="relative z-10 container mx-auto px-6 text-center text-luxury-ivory">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-[10px] md:text-xs tracking-[0.4em] uppercase text-luxury-ivory/60 mb-6"
        >
          Maison Atrévion
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="font-serif text-4xl md:text-6xl lg:text-7xl leading-tight max-w-4xl mx-auto mb-8"
        >
          Private Luxury Sourcing<br />& Concierge
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-luxury-ivory/75 font-light text-base md:text-lg max-w-2xl mx-auto mb-12"
        >
          Rare vehicles, collector timepieces, distinguished properties, yacht charters, private aviation, bespoke travel — and any request that demands the exceptional. Sourced privately. Arranged end to end.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link
            to="/request"
            className="inline-block px-10 py-4 bg-luxury-ivory text-luxury-charcoal text-xs tracking-[0.3em] uppercase hover:bg-luxury-gold transition-colors duration-500"
          >
            Submit a Request
          </Link>
        </motion.div>
      </div>
    </section>

    {/* Pillars */}
    <section className="py-24 md:py-32 px-6">
      <div className="container mx-auto max-w-5xl">
        <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 text-center mb-4">
          Our Domain
        </p>
        <h2 className="font-serif text-3xl md:text-5xl text-center mb-16">
          Every dimension of luxury
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-x-16 md:gap-y-16">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="text-center"
            >
              <div className="w-8 h-px bg-luxury-gold mx-auto mb-6" />
              <h3 className="font-serif text-xl md:text-2xl mb-4">{p.title}</h3>
              <p className="text-foreground/65 font-light text-sm leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center text-foreground/45 font-light text-sm mt-16 max-w-xl mx-auto"
        >
          Beyond the above, our advisors handle any bespoke request — from wedding destinations and honeymoons to one-of-a-kind experiences. If it can be arranged, we will arrange it.
        </motion.p>
      </div>
    </section>

    {/* Process */}
    <section className="py-24 md:py-32 px-6 bg-muted/30">
      <div className="container mx-auto max-w-3xl">
        <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 text-center mb-4">
          The Process
        </p>
        <h2 className="font-serif text-3xl md:text-5xl text-center mb-16">
          Considered. Discreet.
        </h2>

        <div className="border-t border-border/40">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="grid grid-cols-[60px_1fr] md:grid-cols-[100px_1fr] gap-6 md:gap-10 py-10 border-b border-border/40"
            >
              <span className="font-serif text-2xl md:text-3xl text-luxury-gold">{s.n}</span>
              <div>
                <h3 className="font-serif text-xl md:text-2xl mb-3">{s.title}</h3>
                <p className="text-foreground/65 font-light leading-relaxed">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-20">
          <Link
            to="/request"
            className="inline-block px-10 py-4 bg-foreground text-background text-xs tracking-[0.3em] uppercase hover:bg-luxury-gold hover:text-luxury-charcoal transition-colors duration-500"
          >
            Submit a Request
          </Link>
        </div>
      </div>
    </section>

    <ConciergeFooter />
  </div>
);

export default ConciergePage;
