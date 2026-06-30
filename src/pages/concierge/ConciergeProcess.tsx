import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";

const steps = [
  { n: "01", title: "Submit Your Request", desc: "Share what you are seeking — a marque, a reference, a region. The more precise, the better." },
  { n: "02", title: "We Source Privately", desc: "Our advisors engage our global network of owners, dealers, and brokers — discreetly and without disclosure." },
  { n: "03", title: "Curated Selections", desc: "You receive a hand-picked shortlist with full provenance, condition reports, and pricing." },
  { n: "04", title: "Acquisition Coordinated", desc: "We oversee inspection, negotiation, escrow, and delivery — end to end." },
];

const ConciergeProcess = () => (
  <div className="min-h-screen bg-background text-foreground">
    <ConciergeNav />

    <section className="pt-40 pb-20 px-6">
      <div className="container mx-auto max-w-3xl text-center">
        <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 mb-6">The Process</p>
        <h1 className="font-serif text-4xl md:text-6xl leading-tight mb-8">
          Considered. Discreet.<br />Without compromise.
        </h1>
        <p className="text-foreground/65 font-light text-base md:text-lg max-w-xl mx-auto">
          Four steps from initial enquiry to delivery. No browsing, no pressure — only what you ask for.
        </p>
      </div>
    </section>

    <section className="px-6 pb-24">
      <div className="container mx-auto max-w-3xl">
        <div className="space-y-px border-t border-border/40">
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

export default ConciergeProcess;
