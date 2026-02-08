import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const policies = [
  { id: "terms-of-service", title: "Terms of Service" },
  { id: "privacy-policy", title: "Privacy Policy" },
  { id: "listing-policy", title: "Listing Policy" },
  { id: "seller-responsibilities", title: "Seller Responsibilities Policy" },
  { id: "buyer-disclaimer", title: "Buyer Disclaimer" },
  { id: "content-image-rights", title: "Content & Image Rights Policy" },
  { id: "anti-fraud-authenticity", title: "Anti-Fraud & Authenticity Policy" },
  { id: "communication-policy", title: "Communication Policy" },
  { id: "removal-takedown", title: "Removal & Takedown Policy" },
];

const policyContent: Record<string, string> = {
  "terms-of-service": "Policy content coming soon.",
  "privacy-policy": "Policy content coming soon.",
  "listing-policy": "Policy content coming soon.",
  "seller-responsibilities": "Policy content coming soon.",
  "buyer-disclaimer": "Policy content coming soon.",
  "content-image-rights": "Policy content coming soon.",
  "anti-fraud-authenticity": "Policy content coming soon.",
  "communication-policy": "Policy content coming soon.",
  "removal-takedown": "Policy content coming soon.",
};

const Policies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activePolicyId = searchParams.get("policy") || policies[0].id;

  const activePolicy = policies.find((p) => p.id === activePolicyId) || policies[0];

  const handleSelect = (id: string) => {
    setSearchParams({ policy: id });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-6 lg:px-12">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-primary-foreground/50 font-sans font-medium mb-6"
          >
            Legal
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight"
          >
            Policies
          </motion.h1>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 bg-background">
        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
            {/* Sidebar */}
            <nav className="lg:w-72 shrink-0">
              <h2 className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-sans font-medium mb-6">
                All Policies
              </h2>
              <ScrollArea className="lg:h-[calc(100vh-20rem)]">
                <ul className="space-y-1">
                  {policies.map((policy) => (
                    <li key={policy.id}>
                      <button
                        onClick={() => handleSelect(policy.id)}
                        className={cn(
                          "w-full text-left px-4 py-3 text-sm transition-colors duration-200 rounded-sm flex items-center gap-3",
                          activePolicyId === policy.id
                            ? "bg-secondary text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                        )}
                      >
                        <FileText className="h-4 w-4 shrink-0 opacity-50" />
                        {policy.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </nav>

            {/* Policy Content */}
            <motion.article
              key={activePolicyId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex-1 min-w-0"
            >
              <h2 className="font-serif text-2xl md:text-3xl mb-8">
                {activePolicy.title}
              </h2>
              <div className="prose prose-neutral max-w-none text-muted-foreground leading-relaxed">
                <p>{policyContent[activePolicyId]}</p>
              </div>
            </motion.article>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Policies;
