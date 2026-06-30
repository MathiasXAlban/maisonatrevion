import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import { Mail, MessageCircle } from "lucide-react";

const ConciergeContact = () => (
  <div className="min-h-screen bg-background text-foreground">
    <ConciergeNav />

    <section className="pt-40 pb-24 px-6">
      <div className="container mx-auto max-w-2xl text-center">
        <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 mb-6">Contact</p>
        <h1 className="font-serif text-4xl md:text-6xl leading-tight mb-8">
          A quiet conversation.
        </h1>
        <p className="text-foreground/65 font-light text-base md:text-lg mb-16">
          For enquiries, partnerships, or to begin a private sourcing brief — we respond personally within 24 hours.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a
            href="mailto:concierge@maisonatrevion.com"
            className="group p-8 border border-border/40 hover:border-luxury-gold transition-colors duration-500"
          >
            <Mail className="w-5 h-5 mx-auto mb-5 text-luxury-gold" />
            <p className="text-[10px] tracking-[0.3em] uppercase text-foreground/50 mb-3">Email</p>
            <p className="font-serif text-base md:text-lg">concierge@maisonatrevion.com</p>
          </a>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noreferrer"
            className="group p-8 border border-border/40 hover:border-luxury-gold transition-colors duration-500"
          >
            <MessageCircle className="w-5 h-5 mx-auto mb-5 text-luxury-gold" />
            <p className="text-[10px] tracking-[0.3em] uppercase text-foreground/50 mb-3">WhatsApp</p>
            <p className="font-serif text-base md:text-lg">Message Directly</p>
          </a>
        </div>
      </div>
    </section>

    <ConciergeFooter />
  </div>
);

export default ConciergeContact;
