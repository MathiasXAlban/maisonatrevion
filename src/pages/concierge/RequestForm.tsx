import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import ConciergeNav from "@/components/concierge/ConciergeNav";
import ConciergeFooter from "@/components/concierge/ConciergeFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

type FormData = {
  category: string;
  desiredItem: string;
  budget: string;
  budgetCustom: string;
  timing: string;
  preferences: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  contactMethod: string;
  readiness: string;
};

const categories = [
  "Luxury Car",
  "Watch",
  "Real Estate",
  "Yacht",
  "Jet / Helicopter",
  "Luxury Travel",
  "Other",
];

const budgetRanges = [
  "Up to €25,000",
  "€25,000–€100,000",
  "€100,000–€500,000",
  "€500,000–€1M",
  "€1M+",
  "Custom",
];

const timings = ["Urgent", "Within 30 days", "Flexible", "Just exploring"];

const contactMethods = ["Email", "Phone", "WhatsApp"];

const readinessOptions = [
  "Yes, actively looking",
  "Potentially, depending on options",
  "Just exploring",
];

const desiredPlaceholder = (category: string) => {
  switch (category) {
    case "Luxury Car":
      return "e.g. Ferrari SF90 Stradale, Rosso Corsa, full specification, under 5,000 km...";
    case "Watch":
      return "e.g. Patek Philippe Nautilus 5711, blue dial, full set with EU papers...";
    case "Real Estate":
      return "e.g. Penthouse in Monaco, minimum 300m², sea view, private terrace...";
    case "Yacht":
      return "e.g. 50m motor yacht charter, Mediterranean, August, for 10 guests...";
    case "Jet / Helicopter":
      return "e.g. Private jet from London to Dubai, 6 passengers, next Friday...";
    case "Luxury Travel":
      return "e.g. Two-week private villa in Amalfi, July, 4 guests, full concierge service...";
    default:
      return "Describe what you are looking for in as much detail as you wish.";
  }
};

const RequestForm = () => {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<FormData>({
    category: "",
    desiredItem: "",
    budget: "",
    budgetCustom: "",
    timing: "",
    preferences: "",
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    contactMethod: "",
    readiness: "",
  });
  const [error, setError] = useState("");

  const update = (k: keyof FormData, v: string) =>
    setData((d) => ({ ...d, [k]: v }));

  const steps = [
    { label: "Category", valid: () => !!data.category },
    { label: "Request", valid: () => data.desiredItem.trim().length > 0 },
    {
      label: "Budget",
      valid: () => {
        if (!data.budget) return false;
        if (data.budget === "Custom") return data.budgetCustom.trim().length > 0;
        return true;
      },
    },
    { label: "Timing", valid: () => !!data.timing },
    { label: "Preferences", valid: () => true },
    {
      label: "Contact",
      valid: () =>
        data.name.trim().length > 0 &&
        /\S+@\S+\.\S+/.test(data.email) &&
        data.phone.trim().length > 0 &&
        !!data.contactMethod,
    },
    { label: "Readiness", valid: () => !!data.readiness },
  ];

  const next = async () => {
    if (!steps[step].valid()) {
      setError("Please complete this step before continuing.");
      return;
    }
    setError("");
    if (step < steps.length - 1) setStep(step + 1);
    else await handleSubmit();
  };

  const back = () => {
    setError("");
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      const { error } = await (supabase.from("concierge_requests" as any).insert({
        category: data.category,
        desired_item: data.desiredItem,
        budget: data.budget === "Custom" ? data.budgetCustom : data.budget,
        timing: data.timing,
        preferences: data.preferences || null,
        name: data.name,
        email: data.email,
        phone: data.phone,
        whatsapp: data.whatsapp || null,
        contact_method: data.contactMethod,
        readiness: data.readiness,
      }) as any);
      if (error) throw error;
    } catch (err) {
      console.error("[Maison Atrévion] Failed to save concierge request:", err);
    }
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
            <p className="text-[10px] tracking-[0.4em] uppercase text-foreground/50 mb-6">
              Received
            </p>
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
              {/* Step 1 — Category */}
              {step === 0 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    What are you seeking?
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    Select a category.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {categories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => update("category", c)}
                        className={`p-6 border text-sm tracking-[0.2em] uppercase transition-colors ${
                          c === "Other" ? "col-span-2 md:col-span-3" : ""
                        } ${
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

              {/* Step 2 — Desired item / experience */}
              {step === 1 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    What do you have in mind?
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    Describe the item or experience you are looking for.
                  </p>
                  <Textarea
                    value={data.desiredItem}
                    onChange={(e) => update("desiredItem", e.target.value)}
                    rows={7}
                    placeholder={desiredPlaceholder(data.category)}
                    className="text-base border-x-0 border-t-0 border-b rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold resize-none"
                  />
                </div>
              )}

              {/* Step 3 — Budget */}
              {step === 2 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    Budget range
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    An indication only — we work within your means.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    {budgetRanges.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => update("budget", b)}
                        className={`p-5 border text-sm tracking-[0.15em] uppercase transition-colors ${
                          data.budget === b
                            ? "border-luxury-gold bg-luxury-gold/5"
                            : "border-border/40 hover:border-foreground/60"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  {data.budget === "Custom" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Input
                        value={data.budgetCustom}
                        onChange={(e) => update("budgetCustom", e.target.value)}
                        placeholder="e.g. €2,000 per night, or €15,000 total"
                        className="h-14 text-center text-base border-x-0 border-t-0 border-b rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                      />
                    </motion.div>
                  )}
                </div>
              )}

              {/* Step 4 — Timing */}
              {step === 3 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    Timing
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    When do you wish to proceed?
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {timings.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => update("timing", t)}
                        className={`p-6 border text-sm tracking-[0.2em] uppercase transition-colors ${
                          data.timing === t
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

              {/* Step 5 — Preferences / notes */}
              {step === 4 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    Preferences & notes
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    Colour, model year, region, dates, number of guests — anything that matters.
                  </p>
                  <Textarea
                    value={data.preferences}
                    onChange={(e) => update("preferences", e.target.value)}
                    rows={7}
                    placeholder="Add any specific requirements or details you feel are relevant. Nothing is too much detail."
                    className="text-base border-x-0 border-t-0 border-b rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold resize-none"
                  />
                  <p className="text-center text-foreground/40 text-xs tracking-widest uppercase mt-4">
                    Optional
                  </p>
                </div>
              )}

              {/* Step 6 — Contact details */}
              {step === 5 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    Your details
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    We respond personally — never to a list.
                  </p>
                  <div className="space-y-5">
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
                      placeholder="Email address"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                    <Input
                      value={data.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="Phone number"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                    <Input
                      value={data.whatsapp}
                      onChange={(e) => update("whatsapp", e.target.value)}
                      placeholder="WhatsApp number (optional, if different)"
                      className="h-12 border-x-0 border-t-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-luxury-gold"
                    />
                    <div className="pt-2">
                      <p className="text-xs tracking-[0.3em] uppercase text-foreground/50 mb-4">
                        Preferred contact method
                      </p>
                      <div className="flex gap-4">
                        {contactMethods.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => update("contactMethod", m)}
                            className={`flex-1 py-4 border text-xs tracking-[0.2em] uppercase transition-colors ${
                              data.contactMethod === m
                                ? "border-luxury-gold bg-luxury-gold/5"
                                : "border-border/40 hover:border-foreground/60"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 7 — Readiness */}
              {step === 6 && (
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl text-center mb-3">
                    One final question
                  </h2>
                  <p className="text-center text-foreground/60 font-light mb-12">
                    Are you ready to proceed if a suitable option is found?
                  </p>
                  <div className="grid grid-cols-1 gap-4">
                    {readinessOptions.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => update("readiness", r)}
                        className={`p-6 border text-sm tracking-[0.15em] uppercase transition-colors ${
                          data.readiness === r
                            ? "border-luxury-gold bg-luxury-gold/5"
                            : "border-border/40 hover:border-foreground/60"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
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
