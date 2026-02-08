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

const policyContent: Record<string, React.ReactNode> = {
  "terms-of-service": (
    <>
      <p className="text-sm text-muted-foreground/70 mb-6">Maison Atrévion — Effective Date: 8/2-2026</p>
      <p className="mb-4">These Terms of Service ("Terms") govern your access to and use of the Maison Atrévion platform.</p>
      <p className="mb-8">By accessing or using the platform, you agree to these Terms.</p>

      <h3 className="font-serif text-xl mb-3">1. Nature of the Platform</h3>
      <p className="mb-3">Maison Atrévion is a curated discovery and exposure platform for luxury assets, including real estate, vehicles, and high-end watches.</p>
      <p className="mb-2">Maison Atrévion is not:</p>
      <ul className="list-disc pl-6 mb-8 space-y-1">
        <li>A broker</li>
        <li>A dealer</li>
        <li>A marketplace operator</li>
        <li>An escrow service</li>
        <li>A party to any transaction</li>
      </ul>
      <p className="mb-8">All transactions, negotiations, contracts, payments, inspections, and transfers occur entirely off-platform between buyers and sellers.</p>

      <h3 className="font-serif text-xl mb-3">2. Eligibility</h3>
      <p className="mb-3">You must be legally capable of entering binding agreements in your jurisdiction to use the platform.</p>
      <p className="mb-8">By submitting a listing, you confirm that you meet this requirement.</p>

      <h3 className="font-serif text-xl mb-3">3. Accounts</h3>
      <p className="mb-3">Certain features require account creation.</p>
      <p className="mb-2">You agree to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Provide accurate information</li>
        <li>Maintain account security</li>
        <li>Accept responsibility for activity under your account</li>
      </ul>
      <p className="mb-8">Maison Atrévion may suspend or terminate accounts at its discretion.</p>

      <h3 className="font-serif text-xl mb-3">4. Listings & Submissions</h3>
      <p className="mb-3">All listings are subject to manual review and approval.</p>
      <p className="mb-2">Maison Atrévion reserves the right to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Approve or reject any listing</li>
        <li>Remove listings at any time</li>
        <li>Set quality and presentation standards</li>
      </ul>
      <p className="mb-8">Approval does not imply endorsement or verification.</p>

      <h3 className="font-serif text-xl mb-3">5. Seller Responsibilities</h3>
      <p className="mb-2">Sellers confirm that they:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Own the asset or are authorized to represent it</li>
        <li>Provide accurate and truthful information</li>
        <li>Comply with all applicable laws</li>
        <li>Update or remove listings when availability changes</li>
      </ul>
      <p className="mb-8">Sellers are solely responsible for their listings and conduct.</p>

      <h3 className="font-serif text-xl mb-3">6. Buyer Responsibilities</h3>
      <p className="mb-2">Buyers acknowledge that:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Listings are provided by third parties</li>
        <li>Information may not be independently verified</li>
        <li>Due diligence is their sole responsibility</li>
      </ul>
      <p className="mb-8">Maison Atrévion makes no guarantees regarding accuracy, value, or condition.</p>

      <h3 className="font-serif text-xl mb-3">7. No Liability for Transactions</h3>
      <p className="mb-2">Maison Atrévion is not responsible for:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Financial loss</li>
        <li>Fraud or misrepresentation</li>
        <li>Disputes between users</li>
        <li>Failed or completed transactions</li>
        <li>Legal, mechanical, or financial outcomes</li>
      </ul>
      <p className="mb-8">Users engage with each other at their own risk.</p>

      <h3 className="font-serif text-xl mb-3">8. Intellectual Property</h3>
      <p className="mb-3">All platform content, branding, and design elements belong to Maison Atrévion unless otherwise stated.</p>
      <p className="mb-8">Unauthorized use, copying, or reproduction is prohibited.</p>

      <h3 className="font-serif text-xl mb-3">9. Platform Control</h3>
      <p className="mb-2">Maison Atrévion reserves the right to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Modify or discontinue services</li>
        <li>Adjust platform structure or features</li>
        <li>Enforce standards to preserve quality and trust</li>
      </ul>
      <p className="mb-8">No guarantee of uninterrupted access is provided.</p>

      <h3 className="font-serif text-xl mb-3">10. Limitation of Liability</h3>
      <p className="mb-8">To the fullest extent permitted by law, Maison Atrévion shall not be liable for any indirect, incidental, or consequential damages arising from platform use.</p>

      <h3 className="font-serif text-xl mb-3">11. Governing Law</h3>
      <p className="mb-8">These Terms shall be governed by applicable laws in the platform's operating jurisdiction.</p>

      <h3 className="font-serif text-xl mb-3">12. Changes to Terms</h3>
      <p>We may update these Terms at any time. Continued use of the platform constitutes acceptance of the revised Terms.</p>
    </>
  ),
  "privacy-policy": (
    <>
      <p className="text-sm text-muted-foreground/70 mb-6">Maison Atrévion — Effective Date: 8/2-2026</p>
      <p className="mb-4">Maison Atrévion ("Maison Atrévion", "we", "us", "our") respects your privacy and is committed to protecting personal data. This Privacy Policy explains how information is collected, used, and handled when you access or use our platform.</p>

      <h3 className="font-serif text-xl mb-3">1. Scope of This Policy</h3>
      <p className="mb-3">This Privacy Policy applies to all visitors, users, buyers, and sellers who access or interact with the Maison Atrévion website and services.</p>
      <p className="mb-8">By using the platform, you consent to the collection and use of information in accordance with this policy.</p>

      <h3 className="font-serif text-xl mb-3">2. Information We Collect</h3>
      <p className="mb-4">We collect only information that is necessary to operate the platform effectively and maintain quality and trust.</p>
      <h4 className="font-medium mb-2">Information You Provide</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Name</li>
        <li>Email address</li>
        <li>Account credentials</li>
        <li>Listing details and asset information</li>
        <li>Enquiry messages submitted through the platform</li>
        <li>Any information voluntarily provided in communications</li>
      </ul>
      <h4 className="font-medium mb-2">Automatically Collected Information</h4>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>IP address</li>
        <li>Browser type and device information</li>
        <li>Pages visited and interaction data</li>
        <li>Basic analytics and usage metrics</li>
      </ul>
      <p className="mb-8">This data is collected using standard technologies such as cookies and analytics tools.</p>

      <h3 className="font-serif text-xl mb-3">3. How We Use Information</h3>
      <p className="mb-2">We use collected information to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Operate and maintain the platform</li>
        <li>Review and manage listings</li>
        <li>Facilitate communication between buyers and sellers</li>
        <li>Verify accounts and prevent misuse</li>
        <li>Improve platform quality, performance, and security</li>
        <li>Comply with legal obligations</li>
      </ul>
      <p className="mb-8">We do not use your data for mass advertising or unsolicited marketing.</p>

      <h3 className="font-serif text-xl mb-3">4. Data Sharing</h3>
      <p className="mb-3">Maison Atrévion does not sell or rent personal data.</p>
      <p className="mb-2">Information may be shared only in the following cases:</p>
      <ul className="list-disc pl-6 mb-8 space-y-1">
        <li>Between buyers and sellers when an enquiry is made</li>
        <li>With service providers necessary to operate the platform</li>
        <li>When required by law or legal process</li>
        <li>To protect the rights, property, or safety of Maison Atrévion or its users</li>
      </ul>

      <h3 className="font-serif text-xl mb-3">5. Cookies & Analytics</h3>
      <p className="mb-2">The platform may use cookies or similar technologies to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Enable core functionality</li>
        <li>Understand site usage</li>
        <li>Improve user experience</li>
      </ul>
      <p className="mb-8">You may disable cookies through your browser settings, though some features may not function properly.</p>

      <h3 className="font-serif text-xl mb-3">6. Data Retention</h3>
      <p className="mb-2">We retain personal data only for as long as necessary to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Fulfill platform purposes</li>
        <li>Meet legal or regulatory requirements</li>
        <li>Maintain platform integrity</li>
      </ul>
      <p className="mb-8">Users may request deletion of their account and associated data, subject to legal retention obligations.</p>

      <h3 className="font-serif text-xl mb-3">7. Data Security</h3>
      <p className="mb-3">We take reasonable technical and organizational measures to protect personal data from unauthorized access, misuse, or loss.</p>
      <p className="mb-8">However, no system can be guaranteed to be completely secure.</p>

      <h3 className="font-serif text-xl mb-3">8. International Use</h3>
      <p className="mb-8">Maison Atrévion may be accessed internationally. By using the platform, you acknowledge that your data may be processed in jurisdictions outside your own.</p>

      <h3 className="font-serif text-xl mb-3">9. Your Rights</h3>
      <p className="mb-2">Depending on your jurisdiction, you may have the right to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Access your personal data</li>
        <li>Request correction or deletion</li>
        <li>Withdraw consent where applicable</li>
      </ul>
      <p className="mb-8">Requests can be made by contacting us through the platform.</p>

      <h3 className="font-serif text-xl mb-3">10. Changes to This Policy</h3>
      <p>We may update this Privacy Policy from time to time. Continued use of the platform constitutes acceptance of the updated policy.</p>
    </>
  ),
  "listing-policy": (
    <>
      <p className="text-sm text-muted-foreground/70 mb-6">Maison Atrévion — Effective Date: 8/2-2026</p>
      <p className="mb-4">Maison Atrévion is a curated luxury discovery platform. This Listing Policy defines what may be listed on the platform, the standards each listing must meet, and the conditions under which listings may be approved, rejected, or removed.</p>
      <p className="mb-8">All listings are subject to manual review and approval. Submission does not guarantee publication.</p>

      <h3 className="font-serif text-xl mb-3">1. Eligible Asset Categories</h3>
      <p className="mb-4">Maison Atrévion currently accepts listings within the following categories only:</p>
      <h4 className="font-medium mb-2">Luxury Real Estate</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Villas</li>
        <li>Estates</li>
        <li>Penthouses</li>
        <li>Architecturally significant properties</li>
        <li>High-end residential developments</li>
        <li>Off-market or discreet properties (subject to approval)</li>
      </ul>
      <h4 className="font-medium mb-2">Luxury Vehicles</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Exotic and hypercars</li>
        <li>Limited-edition and collector vehicles</li>
        <li>Classic or investment-grade automobiles</li>
        <li>Ultra-luxury sedans and grand tourers</li>
      </ul>
      <h4 className="font-medium mb-2">High-End Watches</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Fine mechanical watches</li>
        <li>Collectible references</li>
        <li>Limited-production and investment-grade timepieces</li>
      </ul>
      <p className="mb-8">Listings outside these categories are not permitted.</p>

      <h3 className="font-serif text-xl mb-3">2. Minimum Quality Standards</h3>
      <p className="mb-4">All listings must meet Maison Atrévion's presentation and quality requirements.</p>
      <h4 className="font-medium mb-2">Imagery</h4>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>High-resolution, professional or high-quality images</li>
        <li>Clear, well-lit photographs</li>
        <li>No watermarks, heavy filters, or promotional overlays</li>
        <li>Images must represent the actual asset listed</li>
      </ul>
      <p className="mb-4">Stock images may be rejected unless explicitly approved.</p>
      <h4 className="font-medium mb-2">Descriptions</h4>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Accurate, clear, and complete descriptions</li>
        <li>No exaggerated, misleading, or promotional language</li>
        <li>Relevant specifications, condition details, and context</li>
        <li>No false scarcity or artificial urgency</li>
      </ul>
      <p className="mb-8">Listings that lack sufficient detail may be rejected.</p>

      <h3 className="font-serif text-xl mb-3">3. Accuracy & Representation</h3>
      <p className="mb-3">All information provided must be truthful and current.</p>
      <p className="mb-2">This includes:</p>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Asset condition</li>
        <li>Specifications</li>
        <li>Pricing (if displayed)</li>
        <li>Availability</li>
        <li>Location (where applicable)</li>
      </ul>
      <p className="mb-2">Misrepresentation of any kind is strictly prohibited, including:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Incorrect condition statements</li>
        <li>Altered imagery</li>
        <li>Omitted defects or material facts</li>
        <li>Misleading pricing or "guide" prices used for attention</li>
      </ul>
      <p className="mb-8">Maison Atrévion reserves the right to remove any listing found to be inaccurate.</p>

      <h3 className="font-serif text-xl mb-3">4. Ownership & Authorization</h3>
      <p className="mb-2">By submitting a listing, the seller confirms that they:</p>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Own the asset or</li>
        <li>Are legally authorized to represent the owner</li>
      </ul>
      <p className="mb-2">Maison Atrévion may request proof of ownership or authorization at any time, including but not limited to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Registration documents</li>
        <li>Dealer or agency credentials</li>
        <li>Written authorization from the owner</li>
      </ul>
      <p className="mb-8">Failure to provide verification may result in rejection or removal.</p>

      <h3 className="font-serif text-xl mb-3">5. Prohibited Items & Practices</h3>
      <p className="mb-4">The following are strictly prohibited:</p>
      <h4 className="font-medium mb-2">Watches</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Replica, counterfeit, or imitation watches</li>
        <li>Modified watches presented as original</li>
        <li>Misrepresented reference numbers or provenance</li>
      </ul>
      <h4 className="font-medium mb-2">Vehicles</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Salvage, heavily damaged, or undisclosed rebuilt vehicles</li>
        <li>Vehicles with falsified history or documentation</li>
      </ul>
      <h4 className="font-medium mb-2">Real Estate</h4>
      <ul className="list-disc pl-6 mb-4 space-y-1">
        <li>Properties without legal right to sell or represent</li>
        <li>Listings used solely for lead capture without genuine intent to sell</li>
      </ul>
      <h4 className="font-medium mb-2">General Prohibitions</h4>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Fraudulent listings</li>
        <li>Misleading pricing strategies</li>
        <li>Assets that violate applicable laws or regulations</li>
        <li>Duplicate or spam submissions</li>
      </ul>
      <p className="mb-8">Any attempt to circumvent platform standards may result in account termination.</p>

      <h3 className="font-serif text-xl mb-3">6. Admin Review & Approval</h3>
      <p className="mb-3">All listings must be approved by Maison Atrévion before publication.</p>
      <p className="mb-2">Maison Atrévion reserves the right to:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Approve or reject listings at its sole discretion</li>
        <li>Remove live listings at any time</li>
        <li>Request additional information or documentation</li>
        <li>Enforce higher standards as the platform evolves</li>
      </ul>
      <p className="mb-8">Approval does not imply endorsement, verification, or valuation.</p>

      <h3 className="font-serif text-xl mb-3">7. Ongoing Obligations</h3>
      <p className="mb-2">Sellers are responsible for:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Keeping listings up to date</li>
        <li>Removing listings once an asset is sold or unavailable</li>
        <li>Responding professionally to enquiries</li>
        <li>Maintaining accuracy throughout the listing lifecycle</li>
      </ul>
      <p className="mb-8">Outdated or inactive listings may be removed without notice.</p>

      <h3 className="font-serif text-xl mb-3">8. Enforcement & Consequences</h3>
      <p className="mb-2">Violation of this Listing Policy may result in:</p>
      <ul className="list-disc pl-6 mb-3 space-y-1">
        <li>Listing rejection</li>
        <li>Listing removal</li>
        <li>Account suspension or termination</li>
        <li>Permanent restriction from the platform</li>
      </ul>
      <p className="mb-8">Maison Atrévion's decisions are final and made to preserve quality, trust, and long-term credibility.</p>

      <h3 className="font-serif text-xl mb-3">9. Policy Updates</h3>
      <p className="mb-6">This Listing Policy may be updated at any time. Continued use of the platform constitutes acceptance of the revised policy.</p>

      <div className="border-t border-border pt-6 mt-6">
        <p className="italic text-muted-foreground">Maison Atrévion is intentionally selective. Visibility on the platform is a privilege, not an entitlement.</p>
      </div>
    </>
  ),
  "seller-responsibilities": <p>Policy content coming soon.</p>,
  "buyer-disclaimer": <p>Policy content coming soon.</p>,
  "content-image-rights": <p>Policy content coming soon.</p>,
  "anti-fraud-authenticity": <p>Policy content coming soon.</p>,
  "communication-policy": <p>Policy content coming soon.</p>,
  "removal-takedown": <p>Policy content coming soon.</p>,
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
                {policyContent[activePolicyId]}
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
