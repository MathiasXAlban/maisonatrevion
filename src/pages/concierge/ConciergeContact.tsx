import { useState } from "react";
import { motion } from "framer-motion";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MessageCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ConciergeContact = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const update = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      const { error: dbError } = await (supabase.from("concierge_inquiries" as any).insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        message: form.message.trim(),
      }) as any);
      if (dbError) throw dbError;
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again or email us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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

          {/* Contact buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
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

          {/* Divider */}
          <div className="flex items-center gap-6 mb-16">
            <div className="flex-1 h-px bg-border/40" />
            <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/40 shrink-0">
              Or write to us
            </p>
            <div className="flex-1 h-px bg-border/40" />
          </div>

          {/* Contact form */}
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center py-12"
            >
              <div className="w-10 h-px bg-luxury-gold mx-auto mb-8" />
              <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 mb-4">Received</p>
              <h2 className="font-serif text-2xl md:text-3xl mb-4">Thank you.</h2>
              <p className="text-foreground/60 font-light">
                We will respond personally within 24 hours.
              </p>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onSubmit={handleSubmit}
              className="text-left space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] uppercase text-foreground/50">
                    Full name <span className="text-luxury-gold">*</span>
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder="Your name"
                    className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] uppercase text-foreground/50">
                    Email <span className="text-luxury-gold">*</span>
                  </label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="your@email.com"
                    className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] tracking-[0.3em] uppercase text-foreground/50">
                  Phone <span className="text-foreground/30">(optional)</span>
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+1 000 000 0000"
                  className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] tracking-[0.3em] uppercase text-foreground/50">
                  Message <span className="text-luxury-gold">*</span>
                </label>
                <Textarea
                  value={form.message}
                  onChange={(e) => update("message", e.target.value)}
                  placeholder="How can we assist you?"
                  rows={6}
                  className="border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold resize-none"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-foreground text-background text-xs tracking-[0.3em] uppercase hover:bg-luxury-gold hover:text-luxury-charcoal transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="h-3 w-3 animate-spin" />}
                  {isSubmitting ? "Sending…" : "Send Message"}
                </button>
              </div>
            </motion.form>
          )}
        </div>
      </section>

      <ConciergeFooter />
    </div>
  );
};

export default ConciergeContact;
