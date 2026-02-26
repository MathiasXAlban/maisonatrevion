import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import CollapsibleSection from "./CollapsibleSection";

const SELLER_TYPES_REAL_ESTATE = [
  "Private Seller",
  "Real Estate Agency",
  "Property Developer",
  "Investment Firm",
  "Asset Management Company",
  "Auction House",
  "Other",
];

const SELLER_TYPES_AUTOMOBILES = [
  "Private Seller",
  "Authorized Dealership",
  "Independent Dealership",
  "Classic Car Specialist",
  "Exotic Car Dealer",
  "Auction House",
  "Leasing Company",
  "Fleet Manager",
  "Other",
];

const SELLER_TYPES_TIMEPIECES = [
  "Private Seller",
  "Authorized Dealer",
  "Independent Watch Dealer",
  "Watch Boutique",
  "Auction House",
  "Collector",
  "Consignment Service",
  "Other",
];

const SELLER_TYPES_MAP: Record<string, string[]> = {
  real_estate: SELLER_TYPES_REAL_ESTATE,
  automobiles: SELLER_TYPES_AUTOMOBILES,
  timepieces: SELLER_TYPES_TIMEPIECES,
};

export interface SellerInfo {
  seller_type: string;
  seller_type_custom: string;
  seller_business_name: string;
  seller_full_name: string;
  seller_email: string;
  seller_phone: string;
  seller_website: string;
}

interface SellerInfoSectionProps {
  category: string;
  value: SellerInfo;
  onChange: (info: SellerInfo) => void;
}

const FieldGroup = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-sm">{label}{required && <span className="text-accent ml-0.5">*</span>}</Label>
    {children}
  </div>
);

const FieldRow = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
);

const SellerInfoSection = ({ category, value, onChange }: SellerInfoSectionProps) => {
  const sellerTypes = SELLER_TYPES_MAP[category] || SELLER_TYPES_REAL_ESTATE;

  const update = (patch: Partial<SellerInfo>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <CollapsibleSection title="Seller / Business Information" subtitle="Required" defaultOpen>
      <FieldGroup label="Seller Type" required>
        <Select
          value={value.seller_type}
          onValueChange={(v) => update({ seller_type: v, seller_type_custom: v === "Other" ? value.seller_type_custom : "" })}
        >
          <SelectTrigger><SelectValue placeholder="Select seller type" /></SelectTrigger>
          <SelectContent>
            {sellerTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldGroup>

      {value.seller_type === "Other" && (
        <FieldGroup label="Please specify" required>
          <Input
            value={value.seller_type_custom}
            onChange={(e) => update({ seller_type_custom: e.target.value })}
            placeholder="e.g. Family office, Trust, Estate executor"
            maxLength={100}
          />
        </FieldGroup>
      )}

      {value.seller_type && (value.seller_type === "Private Seller" || value.seller_type === "Collector") && (
        <FieldGroup label="Full Name" required>
          <Input
            value={value.seller_full_name}
            onChange={(e) => update({ seller_full_name: e.target.value })}
            placeholder="e.g. James Worthington"
            maxLength={150}
          />
        </FieldGroup>
      )}

      {value.seller_type && value.seller_type !== "Private Seller" && value.seller_type !== "Collector" && (
        <FieldGroup label="Company / Business Name" required>
          <Input
            value={value.seller_business_name}
            onChange={(e) => update({ seller_business_name: e.target.value })}
            placeholder="e.g. Sotheby's International Realty"
            maxLength={200}
          />
        </FieldGroup>
      )}

      <FieldRow>
        <FieldGroup label="Contact Email" required>
          <Input
            type="email"
            value={value.seller_email}
            onChange={(e) => update({ seller_email: e.target.value })}
            placeholder="email@example.com"
            maxLength={200}
          />
        </FieldGroup>
        <FieldGroup label="Contact Phone" required>
          <Input
            type="tel"
            value={value.seller_phone}
            onChange={(e) => update({ seller_phone: e.target.value })}
            placeholder="+1 (555) 123-4567"
            maxLength={30}
          />
        </FieldGroup>
      </FieldRow>

      <FieldGroup label="Website">
        <Input
          type="text"
          value={value.seller_website}
          onChange={(e) => update({ seller_website: e.target.value })}
          placeholder="https://www.example.com"
          maxLength={300}
        />
      </FieldGroup>
    </CollapsibleSection>
  );
};

export default SellerInfoSection;
