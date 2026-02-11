import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import CollapsibleSection from "./CollapsibleSection";
import ImageUploadGrid from "./ImageUploadGrid";
import SellerInfoSection, { type SellerInfo } from "./SellerInfoSection";
import AdminUserSelector from "./AdminUserSelector";

interface TimepiecesFormProps {
  onSuccess: () => void;
  editingListing?: any;
  onCancelEdit?: () => void;
  isAdminMode?: boolean;
}

const BRANDS = ["A. Lange & Söhne","Audemars Piguet","Blancpain","Breguet","Breitling","Cartier","Chopard","F.P. Journe","Girard-Perregaux","Hublot","IWC","Jaeger-LeCoultre","MB&F","Omega","Panerai","Patek Philippe","Richard Mille","Rolex","TAG Heuer","Tudor","Ulysse Nardin","Vacheron Constantin","Zenith","Other"];
const WATCH_TYPES = ["Mechanical","Automatic","Quartz"];
const LISTING_TYPES = ["For sale","For rent"];
const CONDITIONS = ["New","Unworn","Pre-owned"];
const CURRENCIES = ["USD","EUR","GBP","CHF","AED"];
const PRICE_VISIBILITY = ["Show price","Price on request"];
const CASE_MATERIALS = ["Steel","Gold","Rose gold","Platinum","Titanium","Ceramic"];
const CASE_SHAPES = ["Round","Square","Tonneau"];
const MOVEMENT_TYPES = ["Manual","Automatic","Quartz"];
const DIAL_FINISHES = ["Sunburst","Matte","Skeleton"];
const STRAP_MATERIALS = ["Leather","Rubber","Steel","Gold"];
const CLASP_TYPES = ["Deployant","Pin buckle","Folding"];
const CONTACT_METHODS = ["Email","Phone","Both"];
const VIEWING_TYPES = ["In-person","Virtual"];

const COMPLICATIONS = [
  "Date","GMT","Chronograph","Moon phase","Tourbillon",
  "Perpetual calendar","Power reserve indicator",
];

const FieldRow = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
);
const FieldGroup = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-sm">{label}{required && <span className="text-accent ml-0.5">*</span>}</Label>
    {children}
  </div>
);

const TimepiecesForm = ({ onSuccess, editingListing, onCancelEdit, isAdminMode }: TimepiecesFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [adminSelectedUserId, setAdminSelectedUserId] = useState("");

  // S1: Basic
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [reference, setReference] = useState("");
  const [listingType, setListingType] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [priceVisibility, setPriceVisibility] = useState("Show price");

  // S2: Type & Condition
  const [watchType, setWatchType] = useState("");
  const [condition, setCondition] = useState("");

  // S3: Location
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [sellerLocation, setSellerLocation] = useState("");

  // S4: Case
  const [caseMaterial, setCaseMaterial] = useState("");
  const [caseDiameter, setCaseDiameter] = useState("");
  const [caseShape, setCaseShape] = useState("");
  const [waterResistance, setWaterResistance] = useState("");

  // S5: Description
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");

  // S6: Media
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  // S7: Movement (opt)
  const [movementType, setMovementType] = useState("");
  const [caliber, setCaliber] = useState("");
  const [powerReserve, setPowerReserve] = useState("");
  const [frequency, setFrequency] = useState("");

  // S8: Dial (opt)
  const [dialColor, setDialColor] = useState("");
  const [dialFinish, setDialFinish] = useState("");
  const [hourMarkers, setHourMarkers] = useState("");
  const [handsType, setHandsType] = useState("");
  const [lume, setLume] = useState("");

  // S9: Strap (opt)
  const [strapMaterial, setStrapMaterial] = useState("");
  const [strapColor, setStrapColor] = useState("");
  const [claspType, setClaspType] = useState("");
  const [extraStraps, setExtraStraps] = useState(false);

  // S10: Complications (opt)
  const [selectedComplications, setSelectedComplications] = useState<string[]>([]);

  // S11: History (opt)
  const [yearProduction, setYearProduction] = useState("");
  const [yearPurchase, setYearPurchase] = useState("");
  const [originalBox, setOriginalBox] = useState(false);
  const [originalPapers, setOriginalPapers] = useState(false);
  const [serviceHistory, setServiceHistory] = useState("");
  const [warrantyStatus, setWarrantyStatus] = useState("");

  // S12: Condition details (opt)
  const [polished, setPolished] = useState(false);
  const [originalParts, setOriginalParts] = useState(false);
  const [visibleWear, setVisibleWear] = useState(false);
  const [recentlyServiced, setRecentlyServiced] = useState(false);

  // S13: Delivery (opt)
  const [shippingAvailable, setShippingAvailable] = useState(false);
  const [intlShipping, setIntlShipping] = useState(false);
  const [insuredShipping, setInsuredShipping] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("");

  // S14: Seller Info
  const [sellerInfo, setSellerInfo] = useState<SellerInfo>({ seller_type: "", seller_type_custom: "", seller_business_name: "", seller_full_name: "", seller_email: "", seller_phone: "" });

  // S15: Contact (opt)
  const [contactMethod, setContactMethod] = useState("");
  const [viewingType, setViewingType] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  // Pre-populate when editing
  useEffect(() => {
    if (!editingListing) return;
    const m = (editingListing.metadata as any) || {};
    setTitle(editingListing.title || "");
    setBrand(m.brand || "");
    setModel(m.model || "");
    setReference(m.reference || "");
    setPrice(editingListing.price?.toString() || "");
    setCurrency(editingListing.currency || "USD");
    setListingType(m.listing_type || "");
    setPriceVisibility(m.price_visibility || "Show price");
    setWatchType(m.watch_type || "");
    setCondition(m.condition || "");
    const loc = (editingListing.location || "").split(", ");
    setCity(loc[0] || "");
    setCountry(loc[1] || "");
    setSellerLocation(m.seller_location || "");
    setCaseMaterial(m.case_material || "");
    setCaseDiameter(m.case_diameter?.toString() || "");
    setCaseShape(m.case_shape || "");
    setWaterResistance(m.water_resistance || "");
    setShortDesc(m.short_description || "");
    setFullDesc(editingListing.description || "");
    setExistingImages(editingListing.images || []);
    setMovementType(m.movement_type || "");
    setCaliber(m.caliber || "");
    setPowerReserve(m.power_reserve || "");
    setFrequency(m.frequency || "");
    setDialColor(m.dial_color || "");
    setDialFinish(m.dial_finish || "");
    setHourMarkers(m.hour_markers || "");
    setHandsType(m.hands_type || "");
    setLume(m.lume || "");
    setStrapMaterial(m.strap_material || "");
    setStrapColor(m.strap_color || "");
    setClaspType(m.clasp_type || "");
    setExtraStraps(!!m.extra_straps);
    setSelectedComplications(m.complications || []);
    setYearProduction(m.year_production || "");
    setYearPurchase(m.year_purchase || "");
    setOriginalBox(!!m.original_box);
    setOriginalPapers(!!m.original_papers);
    setServiceHistory(m.service_history || "");
    setWarrantyStatus(m.warranty_status || "");
    setPolished(!!m.polished);
    setOriginalParts(!!m.original_parts);
    setVisibleWear(!!m.visible_wear);
    setRecentlyServiced(!!m.recently_serviced);
    setShippingAvailable(!!m.shipping_available);
    setIntlShipping(!!m.international_shipping);
    setInsuredShipping(!!m.insured_shipping);
    setDeliveryTime(m.delivery_time || "");
    setSellerInfo({
      seller_type: m.seller_type || "",
      seller_type_custom: "",
      seller_business_name: m.seller_business_name || "",
      seller_full_name: m.seller_full_name || "",
      seller_email: m.seller_email || "",
      seller_phone: m.seller_phone || "",
    });
    setContactMethod(m.contact_method || "");
    setViewingType(m.viewing_type || "");
    setAdditionalNotes(m.additional_notes || "");
  }, [editingListing]);

  const requiredFilled = [title, brand, model, watchType, condition, country, city, caseMaterial, caseDiameter, caseShape, shortDesc].filter(Boolean).length;
  const progress = Math.round((requiredFilled / 11) * 100);

  const toggleArr = (arr: string[], item: string, set: (v: string[]) => void) => {
    set(arr.includes(item) ? arr.filter((a) => a !== item) : [...arr, item]);
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!user) return [];
    const urls: string[] = [...existingImages];
    for (const file of imageFiles) {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("listing-images").upload(path, file);
      if (error) { console.error("Upload error:", error); continue; }
      const { data } = supabase.storage.from("listing-images").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) return;
    if (isAdminMode && !editingListing && !adminSelectedUserId) {
      setError("Please select a user account to publish this listing under.");
      setTimeout(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      return;
    }
    const isPrivate = sellerInfo.seller_type === "Private Seller" || sellerInfo.seller_type === "Collector";
    const sellerNameMissing = isPrivate ? !sellerInfo.seller_full_name.trim() : !sellerInfo.seller_business_name.trim();
    if (!title.trim() || !brand || !model || !watchType || !condition || !country.trim() || !city.trim() || !caseMaterial || !caseDiameter || !caseShape || !shortDesc.trim() || !sellerInfo.seller_type || !sellerInfo.seller_email.trim() || !sellerInfo.seller_phone.trim() || (sellerInfo.seller_type === "Other" && !sellerInfo.seller_type_custom.trim()) || sellerNameMissing) {
      setError("Please fill in all required fields before submitting.");
      setTimeout(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      return;
    }
    setIsSubmitting(true);
    try {
      const imageUrls = await uploadImages();
      const priceValue = price ? parseFloat(price) : null;
      const locationStr = [city, country].filter(Boolean).join(", ");

      const metadata: Record<string, any> = {
        brand, model, reference: reference || null,
        listing_type: listingType || null,
        price_visibility: priceVisibility,
        watch_type: watchType, condition,
        seller_location: sellerLocation || null,
        case_material: caseMaterial, case_diameter: parseFloat(caseDiameter),
        case_shape: caseShape, water_resistance: waterResistance || null,
        short_description: shortDesc,
        movement_type: movementType || null, caliber: caliber || null,
        power_reserve: powerReserve || null, frequency: frequency || null,
        dial_color: dialColor || null, dial_finish: dialFinish || null,
        hour_markers: hourMarkers || null, hands_type: handsType || null, lume: lume || null,
        strap_material: strapMaterial || null, strap_color: strapColor || null,
        clasp_type: claspType || null, extra_straps: extraStraps,
        complications: selectedComplications.length > 0 ? selectedComplications : null,
        year_production: yearProduction || null, year_purchase: yearPurchase || null,
        original_box: originalBox, original_papers: originalPapers,
        service_history: serviceHistory || null, warranty_status: warrantyStatus || null,
        polished, original_parts: originalParts, visible_wear: visibleWear, recently_serviced: recentlyServiced,
        shipping_available: shippingAvailable, international_shipping: intlShipping,
        insured_shipping: insuredShipping, delivery_time: deliveryTime || null,
        contact_method: contactMethod || null, viewing_type: viewingType || null,
        additional_notes: additionalNotes || null,
        seller_type: sellerInfo.seller_type === "Other" ? sellerInfo.seller_type_custom : sellerInfo.seller_type,
        seller_business_name: sellerInfo.seller_business_name || null,
        seller_full_name: sellerInfo.seller_full_name || null,
        seller_email: sellerInfo.seller_email,
        seller_phone: sellerInfo.seller_phone,
      };

      const listingData = {
        title: title.trim(), category: "timepieces" as const,
        description: fullDesc.trim() || shortDesc.trim(),
        price: priceValue, currency, location: locationStr,
        images: imageUrls.length > 0 ? imageUrls : null, metadata,
      };

      if (editingListing) {
        const { error: updateError } = await supabase.from("listings").update(listingData).eq("id", editingListing.id);
        if (updateError) throw updateError;
        toast({ title: "Listing updated", description: "Your changes have been saved." });
        onCancelEdit?.();
      } else {
        const targetUserId = isAdminMode && !editingListing ? adminSelectedUserId : user.id;
        const { error: insertError } = await supabase.from("listings").insert({ ...listingData, user_id: targetUserId, status: isAdminMode ? "active" : "pending" });
        if (insertError) throw insertError;
        setSubmitted(true);
      }
      onSuccess();
    } catch (err: any) {
      console.error("Listing error:", err);
      setError(err.message || "Failed to save listing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-16 space-y-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-accent" />
        </div>
        <h3 className="font-serif text-2xl text-foreground">{isAdminMode ? "Listing Published" : "Listing Submitted"}</h3>
        <p className="text-muted-foreground max-w-sm mx-auto">
          {isAdminMode ? "The timepiece listing has been published and is now live." : "Your timepiece listing has been submitted for review."}
        </p>
        <Button variant="outline" onClick={() => setSubmitted(false)}>Create Another Listing</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-1">
      {/* Progress */}
      <div className="sticky top-20 z-10 bg-background/95 backdrop-blur-sm py-4 border-b border-border/30 -mx-1 px-1 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Progress</span>
          <span className="text-xs text-muted-foreground">{progress}% complete</span>
        </div>
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-accent transition-all duration-500 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {error && (
        <div ref={errorRef} className="flex items-start gap-3 p-4 bg-destructive/5 border border-destructive/20 text-destructive text-sm mb-4">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /><span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Admin User Selector */}
        {isAdminMode && !editingListing && (
          <AdminUserSelector
            selectedUserId={adminSelectedUserId}
            onUserChange={setAdminSelectedUserId}
          />
        )}

        {/* S1: Basic Information */}
        <CollapsibleSection title="Basic Information" subtitle="Required" defaultOpen>
          <FieldGroup label="Listing Title" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Patek Philippe Nautilus 5711/1A" maxLength={200} />
          </FieldGroup>
          <FieldRow>
            <FieldGroup label="Brand" required>
              <Select value={brand} onValueChange={setBrand}>
                <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                <SelectContent>{BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Model / Collection" required>
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. Nautilus" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Reference Number">
              <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. 5711/1A-010" maxLength={50} />
            </FieldGroup>
            <FieldGroup label="Listing Type">
              <Select value={listingType} onValueChange={setListingType}>
                <SelectTrigger><SelectValue placeholder="Select listing type" /></SelectTrigger>
                <SelectContent>{LISTING_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label={listingType === "For rent" ? "Price / month" : "Price"}>
              <div className="flex gap-2">
                <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={listingType === "For rent" ? "e.g. 2000" : "e.g. 150000"} className="flex-1" />
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </FieldGroup>
            <FieldGroup label="Price Visibility">
              <Select value={priceVisibility} onValueChange={setPriceVisibility}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PRICE_VISIBILITY.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S2: Watch Type & Condition */}
        <CollapsibleSection title="Watch Type & Condition" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Watch Type" required>
              <Select value={watchType} onValueChange={setWatchType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{WATCH_TYPES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Condition" required>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger><SelectValue placeholder="Select condition" /></SelectTrigger>
                <SelectContent>{CONDITIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S3: Location */}
        <CollapsibleSection title="Location" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Country" required>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. Switzerland" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="City" required>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Geneva" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Seller Location">
            <Input value={sellerLocation} onChange={(e) => setSellerLocation(e.target.value)} placeholder="e.g. Private collector" maxLength={200} />
          </FieldGroup>
        </CollapsibleSection>

        {/* S4: Case Details */}
        <CollapsibleSection title="Case Details" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Case Material" required>
              <Select value={caseMaterial} onValueChange={setCaseMaterial}>
                <SelectTrigger><SelectValue placeholder="Select material" /></SelectTrigger>
                <SelectContent>{CASE_MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Case Diameter (mm)" required>
              <Input type="number" min="10" max="60" value={caseDiameter} onChange={(e) => setCaseDiameter(e.target.value)} placeholder="e.g. 40" />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Case Shape" required>
              <Select value={caseShape} onValueChange={setCaseShape}>
                <SelectTrigger><SelectValue placeholder="Select shape" /></SelectTrigger>
                <SelectContent>{CASE_SHAPES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Water Resistance">
              <Input value={waterResistance} onChange={(e) => setWaterResistance(e.target.value)} placeholder="e.g. 120m" maxLength={30} />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S5: Description */}
        <CollapsibleSection title="Description" subtitle="Required" defaultOpen>
          <FieldGroup label="Short Description" required>
            <Input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} placeholder="A headline-style summary" maxLength={300} />
            <p className="text-[10px] text-muted-foreground mt-1">{shortDesc.length}/300</p>
          </FieldGroup>
          <FieldGroup label="Full Description">
            <Textarea value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} placeholder="Detailed watch description..." rows={6} maxLength={5000} />
            <p className="text-[10px] text-muted-foreground mt-1">{fullDesc.length}/5000</p>
          </FieldGroup>
        </CollapsibleSection>

        {/* S6: Media */}
        <CollapsibleSection title="Photos" subtitle="Required · Minimum 4–5 recommended" defaultOpen>
          <ImageUploadGrid
            existingImages={existingImages} newFiles={imageFiles}
            onExistingRemove={(i) => setExistingImages((p) => p.filter((_, idx) => idx !== i))}
            onFilesAdd={(files) => setImageFiles((p) => [...p, ...files])}
            onFileRemove={(i) => setImageFiles((p) => p.filter((_, idx) => idx !== i))}
            onExistingReorder={(from, to) => setExistingImages((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            onFileReorder={(from, to) => setImageFiles((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            maxImages={25}
          />
        </CollapsibleSection>

        {/* S6b: Seller Info */}
        <SellerInfoSection category="timepieces" value={sellerInfo} onChange={setSellerInfo} />

        {/* Optional */}
        <div className="pt-4">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium mb-4">Optional Details</p>
        </div>

        {/* S7: Movement */}
        <CollapsibleSection title="Movement Details">
          <FieldRow>
            <FieldGroup label="Movement Type">
              <Select value={movementType} onValueChange={setMovementType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{MOVEMENT_TYPES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Caliber">
              <Input value={caliber} onChange={(e) => setCaliber(e.target.value)} placeholder="e.g. Cal. 26-330 S C" maxLength={50} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Power Reserve">
              <Input value={powerReserve} onChange={(e) => setPowerReserve(e.target.value)} placeholder="e.g. 45 hours" maxLength={30} />
            </FieldGroup>
            <FieldGroup label="Frequency">
              <Input value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder="e.g. 28,800 vph" maxLength={30} />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S8: Dial */}
        <CollapsibleSection title="Dial Details">
          <FieldRow>
            <FieldGroup label="Dial Color">
              <Input value={dialColor} onChange={(e) => setDialColor(e.target.value)} placeholder="e.g. Blue gradient" maxLength={50} />
            </FieldGroup>
            <FieldGroup label="Dial Finish">
              <Select value={dialFinish} onValueChange={setDialFinish}>
                <SelectTrigger><SelectValue placeholder="Select finish" /></SelectTrigger>
                <SelectContent>{DIAL_FINISHES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Hour Markers">
              <Input value={hourMarkers} onChange={(e) => setHourMarkers(e.target.value)} placeholder="e.g. Applied baton" maxLength={50} />
            </FieldGroup>
            <FieldGroup label="Hands Type">
              <Input value={handsType} onChange={(e) => setHandsType(e.target.value)} placeholder="e.g. Dauphine" maxLength={50} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Lume">
            <Input value={lume} onChange={(e) => setLume(e.target.value)} placeholder="e.g. Super-LumiNova" maxLength={50} />
          </FieldGroup>
        </CollapsibleSection>

        {/* S9: Strap / Bracelet */}
        <CollapsibleSection title="Strap / Bracelet">
          <FieldRow>
            <FieldGroup label="Strap Material">
              <Select value={strapMaterial} onValueChange={setStrapMaterial}>
                <SelectTrigger><SelectValue placeholder="Select material" /></SelectTrigger>
                <SelectContent>{STRAP_MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Strap Color">
              <Input value={strapColor} onChange={(e) => setStrapColor(e.target.value)} placeholder="e.g. Black" maxLength={50} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Clasp Type">
              <Select value={claspType} onValueChange={setClaspType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{CLASP_TYPES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={extraStraps} onCheckedChange={(v) => setExtraStraps(!!v)} />
                <span className="text-sm">Extra straps included</span>
              </label>
            </div>
          </FieldRow>
        </CollapsibleSection>

        {/* S10: Complications */}
        <CollapsibleSection title="Functions & Complications">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {COMPLICATIONS.map((c) => (
              <label key={c} className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={selectedComplications.includes(c)} onCheckedChange={() => toggleArr(selectedComplications, c, setSelectedComplications)} />
                <span className="text-sm">{c}</span>
              </label>
            ))}
          </div>
        </CollapsibleSection>

        {/* S11: History & Authenticity */}
        <CollapsibleSection title="History & Authenticity">
          <FieldRow>
            <FieldGroup label="Year of Production">
              <Input type="number" min="1800" max={new Date().getFullYear()} value={yearProduction} onChange={(e) => setYearProduction(e.target.value)} placeholder="e.g. 2021" />
            </FieldGroup>
            <FieldGroup label="Year of Purchase">
              <Input type="number" min="1800" max={new Date().getFullYear()} value={yearPurchase} onChange={(e) => setYearPurchase(e.target.value)} placeholder="e.g. 2022" />
            </FieldGroup>
          </FieldRow>
          <div className="grid grid-cols-2 gap-3 my-3">
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={originalBox} onCheckedChange={(v) => setOriginalBox(!!v)} /><span className="text-sm">Original box</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={originalPapers} onCheckedChange={(v) => setOriginalPapers(!!v)} /><span className="text-sm">Original papers</span></label>
          </div>
          <FieldRow>
            <FieldGroup label="Service History">
              <Input value={serviceHistory} onChange={(e) => setServiceHistory(e.target.value)} placeholder="e.g. Full service 2024" maxLength={200} />
            </FieldGroup>
            <FieldGroup label="Warranty Status">
              <Input value={warrantyStatus} onChange={(e) => setWarrantyStatus(e.target.value)} placeholder="e.g. Active until 2027" maxLength={200} />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S12: Condition Details */}
        <CollapsibleSection title="Condition Details">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={polished} onCheckedChange={(v) => setPolished(!!v)} /><span className="text-sm">Polished</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={originalParts} onCheckedChange={(v) => setOriginalParts(!!v)} /><span className="text-sm">Original parts</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={visibleWear} onCheckedChange={(v) => setVisibleWear(!!v)} /><span className="text-sm">Visible wear</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={recentlyServiced} onCheckedChange={(v) => setRecentlyServiced(!!v)} /><span className="text-sm">Recently serviced</span></label>
          </div>
        </CollapsibleSection>

        {/* S13: Delivery & Shipping */}
        <CollapsibleSection title="Delivery & Shipping">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={shippingAvailable} onCheckedChange={(v) => setShippingAvailable(!!v)} /><span className="text-sm">Shipping available</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={intlShipping} onCheckedChange={(v) => setIntlShipping(!!v)} /><span className="text-sm">International shipping</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={insuredShipping} onCheckedChange={(v) => setInsuredShipping(!!v)} /><span className="text-sm">Insured shipping</span></label>
          </div>
          <FieldGroup label="Estimated Delivery Time">
            <Input value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} placeholder="e.g. 3–5 business days" maxLength={50} />
          </FieldGroup>
        </CollapsibleSection>



        {/* S15: Contact & Viewings */}
        <CollapsibleSection title="Contact & Viewings" subtitle="Recommended">
          <FieldRow>
            <FieldGroup label="Preferred Contact Method">
              <Select value={contactMethod} onValueChange={setContactMethod}>
                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                <SelectContent>{CONTACT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Viewing Type">
              <Select value={viewingType} onValueChange={setViewingType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{VIEWING_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Additional Notes for Buyers">
            <Textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Any additional information..." rows={3} maxLength={1000} />
          </FieldGroup>
        </CollapsibleSection>
      </div>

      <div className="pt-8 pb-4 flex gap-3">
        <Button type="submit" disabled={isSubmitting} className="btn-luxury uppercase tracking-widest text-xs w-full sm:w-auto px-12 py-6">
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{editingListing ? "Saving..." : isAdminMode ? "Publishing..." : "Submitting..."}</> : editingListing ? "Save Changes" : isAdminMode ? "Publish Listing" : "Submit for Review"}
        </Button>
        {editingListing && onCancelEdit && (
          <Button type="button" variant="outline" onClick={onCancelEdit} className="py-6">Cancel</Button>
        )}
      </div>
    </form>
  );
};

export default TimepiecesForm;
