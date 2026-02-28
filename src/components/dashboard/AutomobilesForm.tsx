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

interface AutomobilesFormProps {
  onSuccess: () => void;
  editingListing?: any;
  onCancelEdit?: () => void;
  isAdminMode?: boolean;
}

const BRANDS = ["Aston Martin","Bentley","BMW","Bugatti","Ferrari","Koenigsegg","Lamborghini","McLaren","Mercedes-Benz","Pagani","Porsche","Rimac","Rolls-Royce","Other"];
const VEHICLE_CATEGORIES = ["Sedan","Coupe","Convertible","SUV","Sports Car","Supercar","Hypercar","Grand Tourer (GT)","Classic & Collector","Other"];
const CONDITIONS = ["New","Used","Certified pre-owned","Other"];
const CURRENCIES = ["USD","EUR","GBP","CHF","AED"];
const LISTING_TYPES = ["For sale", "For rent", "Other"];
const PRICE_VISIBILITY = ["Show price","Price on request"];
const ENGINE_TYPES = ["Petrol","Diesel","Hybrid","Electric","Hydrogen","Other"];
const TRANSMISSIONS = ["Automatic","Manual","Semi-automatic","CVT","Other"];
const DRIVE_TYPES = ["RWD","AWD","FWD","Other"];
const EXTERIOR_FINISHES = ["Metallic","Matte","Gloss","Satin","Other"];
const INTERIOR_MATERIALS = ["Leather","Alcantara","Carbon fiber","Wood","Fabric","Other"];
const SERVICE_HISTORY = ["Full","Partial","None","Unknown","Other"];
const CONTACT_METHODS = ["Email","Phone","Both"];
const VIEWING_TYPES = ["By appointment","Showroom visit","Other"];

const FEATURES = [
  "Carbon ceramic brakes","Adaptive suspension","Sport exhaust",
  "Driver assistance systems","Night vision","Heads-up display",
  "Premium sound system","Navigation system","Apple CarPlay / Android Auto",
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

const AutomobilesForm = ({ onSuccess, editingListing, onCancelEdit, isAdminMode }: AutomobilesFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [adminSelectedUserId, setAdminSelectedUserId] = useState("");

  // S1: Basic
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [variant, setVariant] = useState("");
  const [year, setYear] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [priceVisibility, setPriceVisibility] = useState("Show price");
  const [listingType, setListingType] = useState("For sale");

  // S2: Category & Status
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleCategoryCustom, setVehicleCategoryCustom] = useState("");
  const [condition, setCondition] = useState("");

  // S3: Location
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [dealerLocation, setDealerLocation] = useState("");

  // S4: Technical
  const [mileage, setMileage] = useState("");
  const [mileageUnit, setMileageUnit] = useState("km");
  const [engineType, setEngineType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [driveType, setDriveType] = useState("");

  // S5: Description
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");

  // S6: Media
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  // S7: Performance (opt)
  const [displacement, setDisplacement] = useState("");
  const [horsepower, setHorsepower] = useState("");
  const [torque, setTorque] = useState("");
  const [zeroToHundred, setZeroToHundred] = useState("");
  const [topSpeed, setTopSpeed] = useState("");

  // S8: Exterior (opt)
  const [extColor, setExtColor] = useState("");
  const [extFinish, setExtFinish] = useState("");
  const [wheelSize, setWheelSize] = useState("");
  const [wheelType, setWheelType] = useState("");

  // S9: Interior (opt)
  const [intColor, setIntColor] = useState("");
  const [intMaterial, setIntMaterial] = useState("");
  const [seatType, setSeatType] = useState("");
  const [heatedSeats, setHeatedSeats] = useState(false);

  // S10: Features (opt)
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  // S11: History (opt)
  const [firstReg, setFirstReg] = useState("");
  const [prevOwners, setPrevOwners] = useState("");
  const [serviceHistory, setServiceHistory] = useState("");
  const [accidentHistory, setAccidentHistory] = useState("");
  const [warrantyStatus, setWarrantyStatus] = useState("");

  // S12: Usage (opt)
  const [nonSmoker, setNonSmoker] = useState(false);
  const [trackUsage, setTrackUsage] = useState(false);
  const [originalPaint, setOriginalPaint] = useState(false);
  const [matchingNumbers, setMatchingNumbers] = useState(false);

  // S13: Delivery (opt)
  const [intlExport, setIntlExport] = useState(false);
  const [shippingAssist, setShippingAssist] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("");

  // S14: Seller Info
  const [sellerInfo, setSellerInfo] = useState<SellerInfo>({ seller_type: "", seller_type_custom: "", seller_business_name: "", seller_full_name: "", seller_email: "", seller_phone: "", seller_website: "" });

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
    setVariant(m.variant || "");
    setYear(m.year?.toString() || "");
    setPrice(editingListing.price?.toString() || "");
    setCurrency(editingListing.currency || "USD");
    setPriceVisibility(m.price_visibility || "Show price");
    setListingType(m.listing_type || "For sale");
    setVehicleType(m.vehicle_type || "");
    setVehicleCategoryCustom(m.vehicle_category_custom || "");
    setCondition(m.condition || "");
    const loc = (editingListing.location || "").split(", ");
    setCity(loc[0] || "");
    setCountry(loc[1] || "");
    setDealerLocation(m.dealer_location || "");
    setMileage(m.mileage?.toString() || "");
    setMileageUnit(m.mileage_unit || "km");
    setEngineType(m.engine_type || "");
    setTransmission(m.transmission || "");
    setDriveType(m.drive_type || "");
    setShortDesc(m.short_description || "");
    setFullDesc(editingListing.description || "");
    setExistingImages(editingListing.images || []);
    setDisplacement(m.displacement || "");
    setHorsepower(m.horsepower || "");
    setTorque(m.torque || "");
    setZeroToHundred(m.zero_to_hundred || "");
    setTopSpeed(m.top_speed || "");
    setExtColor(m.exterior_color || "");
    setExtFinish(m.exterior_finish || "");
    setWheelSize(m.wheel_size || "");
    setWheelType(m.wheel_type || "");
    setIntColor(m.interior_color || "");
    setIntMaterial(m.interior_material || "");
    setSeatType(m.seat_type || "");
    setHeatedSeats(!!m.heated_seats);
    setSelectedFeatures(m.features || []);
    setFirstReg(m.first_registration || "");
    setPrevOwners(m.previous_owners?.toString() || "");
    setServiceHistory(m.service_history || "");
    setAccidentHistory(m.accident_history || "");
    setWarrantyStatus(m.warranty_status || "");
    setNonSmoker(!!m.non_smoker);
    setTrackUsage(!!m.track_usage);
    setOriginalPaint(!!m.original_paint);
    setMatchingNumbers(!!m.matching_numbers);
    setIntlExport(!!m.international_export);
    setShippingAssist(!!m.shipping_assistance);
    setDeliveryTime(m.delivery_time || "");
    setSellerInfo({
      seller_type: m.seller_type || "",
      seller_type_custom: "",
      seller_business_name: m.seller_business_name || "",
      seller_full_name: m.seller_full_name || "",
      seller_email: m.seller_email || "",
      seller_phone: m.seller_phone || "",
      seller_website: m.seller_website || "",
    });
    setContactMethod(m.contact_method || "");
    setViewingType(m.viewing_type || "");
    setAdditionalNotes(m.additional_notes || "");
  }, [editingListing]);

  const requiredFilled = [title, brand, model, year, vehicleType, condition, country, city, mileage, engineType, transmission, driveType, shortDesc].filter(Boolean).length;
  const progress = Math.round((requiredFilled / 13) * 100);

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
    if (!title.trim() || !brand || !model || !year || !vehicleType || (vehicleType === "Other" && !vehicleCategoryCustom.trim()) || !condition || !country.trim() || !city.trim() || !mileage || !engineType || !transmission || !driveType || !shortDesc.trim() || !sellerInfo.seller_type || !sellerInfo.seller_email.trim() || !sellerInfo.seller_phone.trim() || (sellerInfo.seller_type === "Other" && !sellerInfo.seller_type_custom.trim()) || sellerNameMissing) {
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
        brand, model, variant: variant || null, year: parseInt(year),
        price_visibility: priceVisibility,
        listing_type: listingType,
        vehicle_type: vehicleType === "Other" ? vehicleCategoryCustom : vehicleType, vehicle_category_custom: vehicleType === "Other" ? vehicleCategoryCustom : null, condition,
        dealer_location: dealerLocation || null,
        mileage: parseFloat(mileage), mileage_unit: mileageUnit,
        engine_type: engineType, transmission, drive_type: driveType,
        short_description: shortDesc,
        displacement: displacement || null, horsepower: horsepower || null,
        torque: torque || null, zero_to_hundred: zeroToHundred || null,
        top_speed: topSpeed || null,
        exterior_color: extColor || null, exterior_finish: extFinish || null,
        wheel_size: wheelSize || null, wheel_type: wheelType || null,
        interior_color: intColor || null, interior_material: intMaterial || null,
        seat_type: seatType || null, heated_seats: heatedSeats,
        features: selectedFeatures.length > 0 ? selectedFeatures : null,
        first_registration: firstReg || null, previous_owners: prevOwners ? parseInt(prevOwners) : null,
        service_history: serviceHistory || null, accident_history: accidentHistory || null,
        warranty_status: warrantyStatus || null,
        non_smoker: nonSmoker, track_usage: trackUsage,
        original_paint: originalPaint, matching_numbers: matchingNumbers,
        international_export: intlExport, shipping_assistance: shippingAssist,
        delivery_time: deliveryTime || null,
        contact_method: contactMethod || null, viewing_type: viewingType || null,
        additional_notes: additionalNotes || null,
        seller_type: sellerInfo.seller_type === "Other" ? sellerInfo.seller_type_custom : sellerInfo.seller_type,
        seller_business_name: sellerInfo.seller_business_name || null,
        seller_full_name: sellerInfo.seller_full_name || null,
        seller_email: sellerInfo.seller_email,
        seller_phone: sellerInfo.seller_phone,
        seller_website: sellerInfo.seller_website || null,
        tags: [brand, model, vehicleType === "Other" ? vehicleCategoryCustom : vehicleType, condition, country, city, listingType].filter(Boolean),
      };

      const listingData = {
        title: title.trim(), category: "automobiles" as const,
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
          {isAdminMode ? "The vehicle listing has been published and is now live." : "Your vehicle listing has been submitted for review."}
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
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 2024 Porsche 911 GT3 RS" maxLength={200} />
          </FieldGroup>
          <FieldRow>
            <FieldGroup label="Brand" required>
              <Select value={brand} onValueChange={setBrand}>
                <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                <SelectContent>{BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Model" required>
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. 911 GT3 RS" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Variant / Trim">
              <Input value={variant} onChange={(e) => setVariant(e.target.value)} placeholder="e.g. Weissach Package" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="Year of Manufacture" required>
              <Input type="number" min="1886" max={new Date().getFullYear() + 1} value={year} onChange={(e) => setYear(e.target.value)} placeholder="e.g. 2024" />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Price">
              <div className="flex gap-2">
                <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 350000" className="flex-1" />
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
          <FieldRow>
            <FieldGroup label="Listing Type" required>
              <Select value={listingType} onValueChange={setListingType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{LISTING_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S2: Vehicle Category & Status */}
        <CollapsibleSection title="Vehicle Category & Status" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Vehicle Category" required>
              <Select value={vehicleType} onValueChange={(v) => { setVehicleType(v); if (v !== "Other") setVehicleCategoryCustom(""); }}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{VEHICLE_CATEGORIES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Condition" required>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger><SelectValue placeholder="Select condition" /></SelectTrigger>
                <SelectContent>{CONDITIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          {vehicleType === "Other" && (
            <FieldGroup label="Custom Vehicle Category" required>
              <Input value={vehicleCategoryCustom} onChange={(e) => setVehicleCategoryCustom(e.target.value)} placeholder="e.g. Limousine, Off-Road, Pickup" maxLength={100} />
            </FieldGroup>
          )}
        </CollapsibleSection>

        {/* S3: Location */}
        <CollapsibleSection title="Location" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Country" required>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. Germany" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="City" required>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Stuttgart" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Dealer / Seller Location">
            <Input value={dealerLocation} onChange={(e) => setDealerLocation(e.target.value)} placeholder="e.g. Porsche Centre Stuttgart" maxLength={200} />
          </FieldGroup>
        </CollapsibleSection>

        {/* S4: Technical Specifications */}
        <CollapsibleSection title="Technical Specifications" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Mileage" required>
              <div className="flex gap-2">
                <Input type="number" min="0" value={mileage} onChange={(e) => setMileage(e.target.value)} placeholder="e.g. 12000" className="flex-1" />
                <Select value={mileageUnit} onValueChange={setMileageUnit}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="km">km</SelectItem>
                    <SelectItem value="miles">miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </FieldGroup>
            <FieldGroup label="Engine Type" required>
              <Select value={engineType} onValueChange={setEngineType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{ENGINE_TYPES.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Transmission" required>
              <Select value={transmission} onValueChange={setTransmission}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{TRANSMISSIONS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Drive Type" required>
              <Select value={driveType} onValueChange={setDriveType}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{DRIVE_TYPES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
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
            <Textarea value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} placeholder="Detailed vehicle description..." rows={6} maxLength={5000} />
            <p className="text-[10px] text-muted-foreground mt-1">{fullDesc.length}/5000</p>
          </FieldGroup>
        </CollapsibleSection>

        {/* S6: Media */}
        <CollapsibleSection title="Photos" subtitle="Required · Minimum 5 recommended" defaultOpen>
          <ImageUploadGrid
            existingImages={existingImages} newFiles={imageFiles}
            onExistingRemove={(i) => setExistingImages((p) => p.filter((_, idx) => idx !== i))}
            onFilesAdd={(files) => setImageFiles((p) => [...p, ...files])}
            onFileRemove={(i) => setImageFiles((p) => p.filter((_, idx) => idx !== i))}
            onExistingReorder={(from, to) => setExistingImages((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            onFileReorder={(from, to) => setImageFiles((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            maxImages={50}
          />
        </CollapsibleSection>

        {/* S6b: Seller Info */}
        <SellerInfoSection category="automobiles" value={sellerInfo} onChange={setSellerInfo} />

        {/* Optional */}
        <div className="pt-4">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium mb-4">Optional Details</p>
        </div>

        {/* S7: Performance */}
        <CollapsibleSection title="Performance & Engine">
          <FieldRow>
            <FieldGroup label="Engine Displacement">
              <Input value={displacement} onChange={(e) => setDisplacement(e.target.value)} placeholder="e.g. 4.0L" maxLength={20} />
            </FieldGroup>
            <FieldGroup label="Horsepower">
              <Input value={horsepower} onChange={(e) => setHorsepower(e.target.value)} placeholder="e.g. 525 hp" maxLength={20} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Torque">
              <Input value={torque} onChange={(e) => setTorque(e.target.value)} placeholder="e.g. 465 Nm" maxLength={20} />
            </FieldGroup>
            <FieldGroup label="0–100 km/h">
              <Input value={zeroToHundred} onChange={(e) => setZeroToHundred(e.target.value)} placeholder="e.g. 3.2s" maxLength={20} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Top Speed">
            <Input value={topSpeed} onChange={(e) => setTopSpeed(e.target.value)} placeholder="e.g. 296 km/h" maxLength={20} />
          </FieldGroup>
        </CollapsibleSection>

        {/* S8: Exterior */}
        <CollapsibleSection title="Exterior Details">
          <FieldRow>
            <FieldGroup label="Exterior Color">
              <Input value={extColor} onChange={(e) => setExtColor(e.target.value)} placeholder="e.g. GT Silver Metallic" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="Exterior Finish">
              <Select value={extFinish} onValueChange={setExtFinish}>
                <SelectTrigger><SelectValue placeholder="Select finish" /></SelectTrigger>
                <SelectContent>{EXTERIOR_FINISHES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Wheel Size">
              <Input value={wheelSize} onChange={(e) => setWheelSize(e.target.value)} placeholder='e.g. 20" / 21"' maxLength={20} />
            </FieldGroup>
            <FieldGroup label="Wheel Type">
              <Input value={wheelType} onChange={(e) => setWheelType(e.target.value)} placeholder="e.g. Forged alloy" maxLength={50} />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* S9: Interior */}
        <CollapsibleSection title="Interior Details">
          <FieldRow>
            <FieldGroup label="Interior Color">
              <Input value={intColor} onChange={(e) => setIntColor(e.target.value)} placeholder="e.g. Black / Bordeaux Red" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="Interior Material">
              <Select value={intMaterial} onValueChange={setIntMaterial}>
                <SelectTrigger><SelectValue placeholder="Select material" /></SelectTrigger>
                <SelectContent>{INTERIOR_MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Seat Type">
              <Input value={seatType} onChange={(e) => setSeatType(e.target.value)} placeholder="e.g. Full bucket seats" maxLength={100} />
            </FieldGroup>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={heatedSeats} onCheckedChange={(v) => setHeatedSeats(!!v)} />
                <span className="text-sm">Heated / Ventilated seats</span>
              </label>
            </div>
          </FieldRow>
        </CollapsibleSection>

        {/* S10: Features */}
        <CollapsibleSection title="Features & Options">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {FEATURES.map((f) => (
              <label key={f} className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={selectedFeatures.includes(f)} onCheckedChange={() => toggleArr(selectedFeatures, f, setSelectedFeatures)} />
                <span className="text-sm">{f}</span>
              </label>
            ))}
          </div>
        </CollapsibleSection>

        {/* S11: History */}
        <CollapsibleSection title="History & Documentation">
          <FieldRow>
            <FieldGroup label="First Registration Date">
              <Input type="date" value={firstReg} onChange={(e) => setFirstReg(e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Number of Previous Owners">
              <Input type="number" min="0" value={prevOwners} onChange={(e) => setPrevOwners(e.target.value)} placeholder="e.g. 1" />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Service History">
              <Select value={serviceHistory} onValueChange={setServiceHistory}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{SERVICE_HISTORY.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Warranty Status">
              <Input value={warrantyStatus} onChange={(e) => setWarrantyStatus(e.target.value)} placeholder="e.g. Manufacturer warranty until 2026" maxLength={200} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Accident History">
            <Input value={accidentHistory} onChange={(e) => setAccidentHistory(e.target.value)} placeholder="e.g. No accidents" maxLength={200} />
          </FieldGroup>
        </CollapsibleSection>

        {/* S12: Usage */}
        <CollapsibleSection title="Usage & Condition">
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={nonSmoker} onCheckedChange={(v) => setNonSmoker(!!v)} /><span className="text-sm">Non-smoker vehicle</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={trackUsage} onCheckedChange={(v) => setTrackUsage(!!v)} /><span className="text-sm">Track usage</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={originalPaint} onCheckedChange={(v) => setOriginalPaint(!!v)} /><span className="text-sm">Original paint</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={matchingNumbers} onCheckedChange={(v) => setMatchingNumbers(!!v)} /><span className="text-sm">Matching numbers (classics)</span></label>
          </div>
        </CollapsibleSection>

        {/* S13: Delivery */}
        <CollapsibleSection title="Delivery & Export">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={intlExport} onCheckedChange={(v) => setIntlExport(!!v)} /><span className="text-sm">Available for international export</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><Checkbox checked={shippingAssist} onCheckedChange={(v) => setShippingAssist(!!v)} /><span className="text-sm">Shipping assistance offered</span></label>
          </div>
          <FieldGroup label="Estimated Delivery Time">
            <Input value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} placeholder="e.g. 2–4 weeks" maxLength={50} />
          </FieldGroup>
        </CollapsibleSection>



        {/* S15: Contact */}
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

export default AutomobilesForm;
