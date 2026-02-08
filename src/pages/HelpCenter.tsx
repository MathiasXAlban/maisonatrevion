import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Phone, HelpCircle, ArrowRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I list an asset for sale?",
    answer:
      "Create an account, navigate to your Dashboard, and select 'Create Listing.' Choose the appropriate category and fill in all the required details about your asset.",
  },
  {
    question: "What types of assets can I list?",
    answer:
      "We currently support three categories: Real Estate, Automobiles, and Timepieces. Each category has specialised fields to showcase your asset properly.",
  },
  {
    question: "How do I contact a seller?",
    answer:
      "On any listing page, click the 'Contact Seller' button to send a direct inquiry. You'll need to provide your name, email, and message.",
  },
  {
    question: "How long does it take for my listing to be approved?",
    answer:
      "Our team reviews every listing to ensure quality and accuracy. Most listings are reviewed within 24–48 business hours.",
  },
  {
    question: "Can I edit my listing after it's published?",
    answer:
      "Yes. Set your listing status to 'Draft' from your Dashboard, make your changes, and resubmit for review.",
  },
];

const HelpCenter = () => {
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
            Help Center
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight max-w-3xl"
          >
            How can we help?
          </motion.h1>
        </div>
      </section>

      <main className="py-24 lg:py-32 bg-background">
        <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-24"
          >
            <div className="flex items-center gap-3 mb-10">
              <HelpCircle className="h-5 w-5 text-accent" />
              <h2 className="font-serif text-2xl md:text-3xl">Frequently Asked Questions</h2>
            </div>

            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
                  <AccordionTrigger className="text-left font-serif text-base hover:no-underline py-6">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/60 font-sans font-medium mb-6">
              Still need help?
            </p>
            <h2 className="font-serif text-2xl md:text-3xl mb-10">Get in Touch</h2>

            <div className="grid sm:grid-cols-2 gap-8">
              <div className="bg-card border border-border/50 p-8">
                <div className="p-3 bg-secondary rounded-sm w-fit mb-5">
                  <Mail className="h-5 w-5 text-accent" />
                </div>
                <h4 className="font-serif text-sm mb-2">Email Us</h4>
                <a
                  href="mailto:contact@maisonatrevion.com"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  contact@maisonatrevion.com
                </a>
                <p className="text-xs text-muted-foreground/60 mt-3">
                  We respond within 24 hours on business days.
                </p>
              </div>

              <div className="bg-card border border-border/50 p-8">
                <div className="p-3 bg-secondary rounded-sm w-fit mb-5">
                  <Phone className="h-5 w-5 text-accent" />
                </div>
                <h4 className="font-serif text-sm mb-2">Call Us</h4>
                <a
                  href="tel:+41223456789"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  +41 22 345 67 89
                </a>
                <p className="text-xs text-muted-foreground/60 mt-3">
                  Monday – Friday, 9:00 – 18:00 CET.
                </p>
              </div>
            </div>

            <div className="mt-10 text-center">
              <p className="text-sm text-muted-foreground mb-3">
                Prefer to send us a detailed message?
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-accent transition-colors"
              >
                Visit our Contact page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HelpCenter;
