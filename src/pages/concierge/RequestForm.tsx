import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FormData = {
  category: string;
  budget: string;
  preferences: string;
  timeline: string;
  name: string;
  email: string;
  phone: string;
};

const categories = ["Luxury Cars", "Watches", "Real Estate"];
const timelines = ["Urgent", "1–2 Weeks", "Flexible"];

const RequestForm = () => {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<FormData>({
    category: "",
    budget: "",
    preferences: "",
    timeline: "",
    name: "",
    email: "",
    phone: "",
  });
  const [error, setError] = useState("");

  const update = (k: keyof FormData, v: string) => setData((d) => ({ ...d, [k]: v }));

  const steps = [
    { label: "Category", valid: () => !!data.category },
    { label: "Budget", valid: () => data.budget.trim().length > 0 },
    { label: "Preferences", valid: () => data.preferences.trim().length > 0 },
    { label: "Timeline", valid: () => !!data.timeline },
    {
      label: "Contact",
      valid: () => data.name.trim() && /\S+@\S+\.\S+/.test(data.email) && data.phone.trim().length > 0,
    },
  ];

  const next = () => {
    if (!steps[step].valid()) {
      setError("Please complete this step before continuing.");
      return;
    }
    setError("");
    if (step < steps.length - 1) setStep(step + 1);
    else handleSubmit();
  };

  const back = () => {
    setError("");
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = () => {
    // Frontend-only MVP — log the request for now.
    // eslint-disable-next-line no-console
    console.log("[Maison Atrévion] Concierge request:", data);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <ConciergeNav />
        <section className="flex-1 flex items-center justify-center px-6 pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-xl"
          >
            <div className="w-12 h-px bg-luxury-gold mx-auto mb-8" />
            <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 mb-6">Received</p>
            <h1 className="font-serif text-3xl md:text-5xl leading-tight mb-8">
              Your request has been received.
            </h1>
            <p className="text-foreground/65 font-light text-base md:text-lg mb-12">
              Our team will review your brief and respond personally within 24 hours.
            </p>
            <Link
              to="/"
              className="inline-block px-10 py-4 border border-foreground/30 text-xs tracking-[0.3em] uppercase hover:bg-foreground hover:text-background transition-colors duration-500"
            >
              Return to Maison
            </Link>
          </motion.div>
        </section>
        <ConciergeFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <ConciergeNav />

      <section className="flex-1 pt-32 md:pt-40 pb-20 px-6">
        <div className="container mx-auto max-w-2xl">
          <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 text-center mb-4">
            Step {step + 1} of {steps.length}
          </p>
          <div className="flex items-center justify-center gap-2 mb-12">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-px transition-all duration-500 ${
                  i <= step ? "bg-luxury-gold w-10" : "bg-border w-6"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="min-h-[320px]"
            >
              {step === 0 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">What are you seeking?</h2>
                  <p className="text-center text-foreground/60 font-light mb-12">Select a category.</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {categories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => update("category", c)}
                        className={`p-8 border text-sm tracking-[0.2em] uppercase transition-colors ${
                          data.category === c
                            ? "border-luxury-gold bg-luxury-gold/5"
                            : "border-border/40 hover:border-foreground/60"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">Budget range</h2>
                  <p className="text-center text-foreground/60 font-light mb-12">An indication only.</p>
                  <Input
                    value={data.budget}
                    onChange={(e) => update("budget", e.target.value)}
                    placeholder="e.g. €500,000 – €1,000,000"
                    className="h-14 text-center text-base border-x-0 border-t-0 border-b rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                  />
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">Preferences</h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    Model, brand, region, specifications — whatever matters.
                  </p>
                  <Textarea
                    value={data.preferences}
                    onChange={(e) => update("preferences", e.target.value)}
                    rows={6}
                    placeholder="e.g. Patek Philippe Nautilus 5711, blue dial, full set, EU papers preferred."
                    className="text-base border-x-0 border-t-0 border-b rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold resize-none"
                  />
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">Timeline</h2>
                  <p className="text-center text-foreground/60 font-light mb-12">When do you wish to acquire?</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {timelines.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => update("timeline", t)}
                        className={`p-6 border text-sm tracking-[0.2em] uppercase transition-colors ${
                          data.timeline === t
                            ? "border-luxury-gold bg-luxury-gold/5"
                            : "border-border/40 hover:border-foreground/60"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">Your details</h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    We respond personally — never on a list.
                  </p>
                  <div className="space-y-6">
                    <Input
                      value={data.name}
                      onChange={(e) => update("name", e.target.value)}
                      placeholder="Full name"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                    <Input
                      type="email"
                      value={data.email}
                      onChange={(e) => update("email", e.target.value)}
                      placeholder="Email"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                    <Input
                      value={data.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="Phone / WhatsApp"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {error && (
            <p className="text-center text-sm text-destructive mt-6">{error}</p>
          )}

          <div className="flex items-center justify-between mt-12">
            <button
              type="button"
              onClick={back}
              disabled={step === 0}
              className="text-xs tracking-[0.3em] uppercase text-foreground/60 hover:text-foreground disabled:opacity-30 disabled:hover:text-foreground/60 transition-colors"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={next}
              className="px-10 py-4 bg-foreground text-background text-xs tracking-[0.3em] uppercase hover:bg-luxury-gold hover:text-luxury-charcoal transition-colors duration-500"
            >
              {step === steps.length - 1 ? "Submit Request" : "Continue"}
            </button>
          </div>
        </div>
      </section>

      <ConciergeFooter />
    </div>
  );
};

export default RequestForm;
