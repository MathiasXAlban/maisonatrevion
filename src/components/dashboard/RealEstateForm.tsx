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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import CollapsibleSection from "./CollapsibleSection";
import ImageUploadGrid from "./ImageUploadGrid";
import SellerInfoSection, { type SellerInfo } from "./SellerInfoSection";
import AdminUserSelector from "./AdminUserSelector";

interface RealEstateFormProps {
  onSuccess: () => void;
  editingListing?: any;
  onCancelEdit?: () => void;
  isAdminMode?: boolean;
}

const PROPERTY_TYPES = ["Villa", "Apartment", "Penthouse", "Estate", "Chalet", "Townhouse", "Land", "Castle", "Mansion", "Commercial", "Other"];
const LISTING_TYPES = ["For sale", "For rent", "Auction", "Other"];
const CURRENCIES = ["USD", "EUR", "GBP", "CHF", "AED"];
const PRICE_VISIBILITY = ["Show price", "Price on request"];
const PROPERTY_CONDITIONS = ["New", "Renovated", "Needs renovation", "Other"];
const ORIENTATIONS = ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West", "Other"];
const OWNERSHIP_TYPES = ["Freehold", "Leasehold", "Co-ownership", "Other"];
const CONTACT_METHODS = ["Email", "Phone", "Both"];
const VIEWING_TYPES = ["By appointment", "Private viewing", "Open house", "Other"];

const AMENITIES = [
  "Swimming pool", "Private garden", "Terrace / Balcony", "Wine cellar",
  "Home cinema", "Gym / Spa", "Fireplace", "Elevator",
  "Smart home system", "Guest house", "Staff quarters",
];

const VIEWS_OUTDOOR = [
  "Sea view", "Mountain view", "City view", "Waterfront",
  "Landscaped garden", "Gated property",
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

const RealEstateForm = ({ onSuccess, editingListing, onCancelEdit, isAdminMode }: RealEstateFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [adminSelectedUserId, setAdminSelectedUserId] = useState("");

  // Section 1: Basic Info
  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [listingType, setListingType] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [priceVisibility, setPriceVisibility] = useState("Show price");

  // Section 2: Location
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [showAddress, setShowAddress] = useState(false);

  // Section 3: Size & Layout
  const [livingArea, setLivingArea] = useState("");
  const [areaUnit, setAreaUnit] = useState("m²");
  const [landSize, setLandSize] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");

  // Section 4: Description
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");

  // Section 5: Media
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  // Section 6: Property Details (optional)
  const [yearBuilt, setYearBuilt] = useState("");
  const [lastRenovation, setLastRenovation] = useState("");
  const [condition, setCondition] = useState("");
  const [floor, setFloor] = useState("");
  const [totalFloors, setTotalFloors] = useState("");
  const [orientation, setOrientation] = useState("");
  const [ceilingHeight, setCeilingHeight] = useState("");

  // Section 7: Amenities (optional)
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Section 8: Parking (optional)
  const [hasGarage, setHasGarage] = useState(false);
  const [parkingSpaces, setParkingSpaces] = useState("");
  const [privateDriveway, setPrivateDriveway] = useState(false);
  const [storageRooms, setStorageRooms] = useState(false);

  // Section 9: Views (optional)
  const [selectedViews, setSelectedViews] = useState<string[]>([]);

  // Section 10: Legal (optional)
  const [ownershipType, setOwnershipType] = useState("");
  const [planningPermission, setPlanningPermission] = useState("");
  const [zoningInfo, setZoningInfo] = useState("");

  // Section 11: Energy (optional)
  const [energyRating, setEnergyRating] = useState("");
  const [heatingType, setHeatingType] = useState("");
  const [coolingSystem, setCoolingSystem] = useState("");
  const [solarPanels, setSolarPanels] = useState(false);

  // Section 12: Lifestyle (optional)
  const [distanceCity, setDistanceCity] = useState("");
  const [distanceAirport, setDistanceAirport] = useState("");
  const [nearbyBeaches, setNearbyBeaches] = useState("");
  const [golfCourses, setGolfCourses] = useState("");
  const [marinas, setMarinas] = useState("");
  const [schools, setSchools] = useState("");

  // Section 13: Seller Info
  const [sellerInfo, setSellerInfo] = useState<SellerInfo>({ seller_type: "", seller_type_custom: "", seller_business_name: "", seller_full_name: "", seller_email: "", seller_phone: "", seller_website: "" });

  // Section 14: Contact (optional)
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
    setPropertyType(m.property_type || "");
    setListingType(m.listing_type || "");
    setPrice(editingListing.price?.toString() || "");
    setCurrency(editingListing.currency || "USD");
    setPriceVisibility(m.price_visibility || "Show price");
    const loc = (editingListing.location || "").split(", ");
    setCity(loc[0] || "");
    setCountry(loc[1] || "");
    setArea(m.area_district || "");
    setStreetAddress(m.street_address || "");
    setShowAddress(!!m.show_address);
    setLivingArea(m.living_area?.toString() || "");
    setAreaUnit(m.area_unit || "m²");
    setLandSize(m.land_size?.toString() || "");
    setBedrooms(m.bedrooms?.toString() || "");
    setBathrooms(m.bathrooms?.toString() || "");
    setShortDescription(m.short_description || "");
    setFullDescription(editingListing.description || "");
    setExistingImages(editingListing.images || []);
    setYearBuilt(m.year_built || "");
    setLastRenovation(m.last_renovation || "");
    setCondition(m.condition || "");
    setFloor(m.floor?.toString() || "");
    setTotalFloors(m.total_floors?.toString() || "");
    setOrientation(m.orientation || "");
    setCeilingHeight(m.ceiling_height || "");
    setSelectedAmenities(m.amenities || []);
    setHasGarage(!!m.has_garage);
    setParkingSpaces(m.parking_spaces?.toString() || "");
    setPrivateDriveway(!!m.private_driveway);
    setStorageRooms(!!m.storage_rooms);
    setSelectedViews(m.views || []);
    setOwnershipType(m.ownership_type || "");
    setPlanningPermission(m.planning_permission || "");
    setZoningInfo(m.zoning_info || "");
    setEnergyRating(m.energy_rating || "");
    setHeatingType(m.heating_type || "");
    setCoolingSystem(m.cooling_system || "");
    setSolarPanels(!!m.solar_panels);
    setDistanceCity(m.distance_city || "");
    setDistanceAirport(m.distance_airport || "");
    setNearbyBeaches(m.nearby_beaches || "");
    setGolfCourses(m.golf_courses || "");
    setMarinas(m.marinas || "");
    setSchools(m.schools || "");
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

  // Progress calculation
  const requiredFieldsFilled = [title, propertyType, listingType, country, city, livingArea, bedrooms, bathrooms, shortDescription].filter(Boolean).length;
  const totalRequired = 9;
  const progress = Math.round((requiredFieldsFilled / totalRequired) * 100);

  const toggleArrayItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
    setter(arr.includes(item) ? arr.filter((a) => a !== item) : [...arr, item]);
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!user) return [];
    const urls: string[] = [...existingImages];
    for (const file of imageFiles) {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("listing-images").upload(path, file);
      if (error) { console.error("Upload error:", error); continue; }
      const { data: urlData } = supabase.storage.from("listing-images").getPublicUrl(path);
      urls.push(urlData.publicUrl);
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
    if (!title.trim() || !propertyType || !listingType || !country.trim() || !city.trim() || !livingArea || !bedrooms || !bathrooms || !shortDescription.trim() || !sellerInfo.seller_type || !sellerInfo.seller_email.trim() || !sellerInfo.seller_phone.trim() || (sellerInfo.seller_type === "Other" && !sellerInfo.seller_type_custom.trim()) || sellerNameMissing) {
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
        property_type: propertyType,
        listing_type: listingType,
        price_visibility: priceVisibility,
        area_district: area || null,
        street_address: showAddress ? streetAddress : null,
        show_address: showAddress,
        living_area: livingArea ? parseFloat(livingArea) : null,
        area_unit: areaUnit,
        land_size: landSize ? parseFloat(landSize) : null,
        bedrooms: bedrooms ? parseInt(bedrooms) : null,
        bathrooms: bathrooms ? parseInt(bathrooms) : null,
        short_description: shortDescription,
        year_built: yearBuilt || null,
        last_renovation: lastRenovation || null,
        condition: condition || null,
        floor: floor ? parseInt(floor) : null,
        total_floors: totalFloors ? parseInt(totalFloors) : null,
        orientation: orientation || null,
        ceiling_height: ceilingHeight || null,
        amenities: selectedAmenities.length > 0 ? selectedAmenities : null,
        has_garage: hasGarage,
        parking_spaces: parkingSpaces ? parseInt(parkingSpaces) : null,
        private_driveway: privateDriveway,
        storage_rooms: storageRooms,
        views: selectedViews.length > 0 ? selectedViews : null,
        ownership_type: ownershipType || null,
        planning_permission: planningPermission || null,
        zoning_info: zoningInfo || null,
        energy_rating: energyRating || null,
        heating_type: heatingType || null,
        cooling_system: coolingSystem || null,
        solar_panels: solarPanels,
        distance_city: distanceCity || null,
        distance_airport: distanceAirport || null,
        nearby_beaches: nearbyBeaches || null,
        golf_courses: golfCourses || null,
        marinas: marinas || null,
        schools: schools || null,
        contact_method: contactMethod || null,
        viewing_type: viewingType || null,
        additional_notes: additionalNotes || null,
        seller_type: sellerInfo.seller_type === "Other" ? sellerInfo.seller_type_custom : sellerInfo.seller_type,
        seller_business_name: sellerInfo.seller_business_name || null,
        seller_full_name: sellerInfo.seller_full_name || null,
        seller_email: sellerInfo.seller_email,
        seller_phone: sellerInfo.seller_phone,
        seller_website: sellerInfo.seller_website || null,
        tags: [country, city, area, propertyType].filter(Boolean),
      };

      const listingData = {
        title: title.trim(),
        category: "real_estate" as const,
        description: fullDescription.trim() || shortDescription.trim(),
        price: priceValue,
        currency,
        location: locationStr,
        images: imageUrls.length > 0 ? imageUrls : null,
        metadata,
      };

      if (editingListing) {
        const { error: updateError } = await supabase.from("listings").update(listingData).eq("id", editingListing.id);
        if (updateError) throw updateError;
        toast({ title: "Listing updated", description: "Your changes have been saved." });
        onCancelEdit?.();
      } else {
        const targetUserId = isAdminMode && !editingListing ? adminSelectedUserId : user.id;
        const { error: insertError } = await supabase.from("listings").insert({
          ...listingData,
          user_id: targetUserId,
          status: isAdminMode ? "active" : "pending",
        });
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
          {isAdminMode
            ? "The property listing has been published and is now live."
            : "Your property listing has been submitted for review. You'll be notified once it's approved."}
        </p>
        <Button variant="outline" onClick={() => setSubmitted(false)}>
          Create Another Listing
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-1">
      {/* Progress Bar */}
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
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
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

        {/* SECTION 1: Basic Information */}
        <CollapsibleSection title="Basic Information" subtitle="Required" defaultOpen>
          <FieldGroup label="Listing Title" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Waterfront Villa in Cap Ferrat" maxLength={200} />
          </FieldGroup>
          <FieldRow>
            <FieldGroup label="Property Type" required>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Listing Type" required>
              <Select value={listingType} onValueChange={setListingType}>
                <SelectTrigger><SelectValue placeholder="Sale or rent" /></SelectTrigger>
                <SelectContent>
                  {LISTING_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label={listingType === "For rent" ? "Price / month" : "Price"}>
              <div className="flex gap-2">
                <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={listingType === "For rent" ? "e.g. 10000" : "e.g. 5000000"} className="flex-1" />
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </FieldGroup>
            <FieldGroup label="Price Visibility">
              <Select value={priceVisibility} onValueChange={setPriceVisibility}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRICE_VISIBILITY.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* SECTION 2: Location */}
        <CollapsibleSection title="Location" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Country" required>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. France" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="City" required>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Nice" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Area / District">
              <Input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Cap Ferrat" maxLength={100} />
            </FieldGroup>
            <FieldGroup label="Street Address">
              <Input value={streetAddress} onChange={(e) => setStreetAddress(e.target.value)} placeholder="Optional" maxLength={200} />
              <div className="flex items-center gap-2 mt-2">
                <Checkbox id="showAddress" checked={showAddress} onCheckedChange={(v) => setShowAddress(!!v)} />
                <label htmlFor="showAddress" className="text-xs text-muted-foreground cursor-pointer">Show address publicly</label>
              </div>
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* SECTION 3: Size & Layout */}
        <CollapsibleSection title="Property Size & Layout" subtitle="Required" defaultOpen>
          <FieldRow>
            <FieldGroup label="Living Area" required>
              <div className="flex gap-2">
                <Input type="number" min="0" value={livingArea} onChange={(e) => setLivingArea(e.target.value)} placeholder="e.g. 350" className="flex-1" />
                <Select value={areaUnit} onValueChange={setAreaUnit}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="m²">m²</SelectItem>
                    <SelectItem value="sq ft">sq ft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </FieldGroup>
            <FieldGroup label="Land Size">
              <Input type="number" min="0" value={landSize} onChange={(e) => setLandSize(e.target.value)} placeholder="Optional" />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Bedrooms" required>
              <Input type="number" min="0" max="99" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} placeholder="e.g. 5" />
            </FieldGroup>
            <FieldGroup label="Bathrooms" required>
              <Input type="number" min="0" max="99" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} placeholder="e.g. 4" />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>

        {/* SECTION 4: Description */}
        <CollapsibleSection title="Description" subtitle="Required" defaultOpen>
          <FieldGroup label="Short Description" required>
            <Input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="A headline-style summary of the property" maxLength={300} />
            <p className="text-[10px] text-muted-foreground mt-1">{shortDescription.length}/300</p>
          </FieldGroup>
          <FieldGroup label="Full Description">
            <Textarea value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} placeholder="Detailed property description..." rows={6} maxLength={5000} />
            <p className="text-[10px] text-muted-foreground mt-1">{fullDescription.length}/5000</p>
          </FieldGroup>
        </CollapsibleSection>

        {/* SECTION 5: Media */}
        <CollapsibleSection title="Photos" subtitle="Required · Minimum 5 recommended" defaultOpen>
          <ImageUploadGrid
            existingImages={existingImages}
            newFiles={imageFiles}
            onExistingRemove={(i) => setExistingImages((prev) => prev.filter((_, idx) => idx !== i))}
            onFilesAdd={(files) => setImageFiles((prev) => [...prev, ...files])}
            onFileRemove={(i) => setImageFiles((prev) => prev.filter((_, idx) => idx !== i))}
            onExistingReorder={(from, to) => setExistingImages((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            onFileReorder={(from, to) => setImageFiles((p) => { const a = [...p]; [a[from], a[to]] = [a[to], a[from]]; return a; })}
            maxImages={50}
          />
        </CollapsibleSection>

        {/* SECTION 5b: Seller Info */}
        <SellerInfoSection category="real_estate" value={sellerInfo} onChange={setSellerInfo} />

        {/* OPTIONAL SECTIONS */}
        <div className="pt-4">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium mb-4">Optional Details</p>
        </div>

        {/* SECTION 6: Property Details */}
        <CollapsibleSection title="Property Details">
          <FieldRow>
            <FieldGroup label="Year Built">
              <Input type="number" min="1800" max={new Date().getFullYear()} value={yearBuilt} onChange={(e) => setYearBuilt(e.target.value)} placeholder="e.g. 2005" />
            </FieldGroup>
            <FieldGroup label="Last Renovation">
              <Input type="number" min="1800" max={new Date().getFullYear()} value={lastRenovation} onChange={(e) => setLastRenovation(e.target.value)} placeholder="e.g. 2022" />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Property Condition">
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger><SelectValue placeholder="Select condition" /></SelectTrigger>
                <SelectContent>
                  {PROPERTY_CONDITIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Orientation">
              <Select value={orientation} onValueChange={setOrientation}>
                <SelectTrigger><SelectValue placeholder="Select orientation" /></SelectTrigger>
                <SelectContent>
                  {ORIENTATIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Floor (if apartment)">
              <Input type="number" min="0" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g. 5" />
            </FieldGroup>
            <FieldGroup label="Total Floors">
              <Input type="number" min="0" value={totalFloors} onChange={(e) => setTotalFloors(e.target.value)} placeholder="e.g. 10" />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Ceiling Height">
            <Input value={ceilingHeight} onChange={(e) => setCeilingHeight(e.target.value)} placeholder="e.g. 3.2m" maxLength={20} />
          </FieldGroup>
        </CollapsibleSection>

        {/* SECTION 7: Amenities */}
        <CollapsibleSection title="Amenities & Features">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {AMENITIES.map((amenity) => (
              <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={selectedAmenities.includes(amenity)}
                  onCheckedChange={() => toggleArrayItem(selectedAmenities, amenity, setSelectedAmenities)}
                />
                <span className="text-sm">{amenity}</span>
              </label>
            ))}
          </div>
        </CollapsibleSection>

        {/* SECTION 8: Parking & Storage */}
        <CollapsibleSection title="Parking & Storage">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={hasGarage} onCheckedChange={(v) => setHasGarage(!!v)} />
              <span className="text-sm">Garage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={privateDriveway} onCheckedChange={(v) => setPrivateDriveway(!!v)} />
              <span className="text-sm">Private driveway</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={storageRooms} onCheckedChange={(v) => setStorageRooms(!!v)} />
              <span className="text-sm">Storage rooms</span>
            </label>
          </div>
          <FieldGroup label="Number of Parking Spaces">
            <Input type="number" min="0" value={parkingSpaces} onChange={(e) => setParkingSpaces(e.target.value)} placeholder="e.g. 3" />
          </FieldGroup>
        </CollapsibleSection>

        {/* SECTION 9: Views & Outdoor */}
        <CollapsibleSection title="Views & Outdoor">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {VIEWS_OUTDOOR.map((view) => (
              <label key={view} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={selectedViews.includes(view)}
                  onCheckedChange={() => toggleArrayItem(selectedViews, view, setSelectedViews)}
                />
                <span className="text-sm">{view}</span>
              </label>
            ))}
          </div>
        </CollapsibleSection>

        {/* SECTION 10: Legal & Ownership */}
        <CollapsibleSection title="Legal & Ownership">
          <FieldRow>
            <FieldGroup label="Ownership Type">
              <Select value={ownershipType} onValueChange={setOwnershipType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {OWNERSHIP_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Planning Permission Status">
              <Input value={planningPermission} onChange={(e) => setPlanningPermission(e.target.value)} placeholder="e.g. Approved" maxLength={200} />
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Zoning Information">
            <Input value={zoningInfo} onChange={(e) => setZoningInfo(e.target.value)} placeholder="e.g. Residential" maxLength={200} />
          </FieldGroup>
        </CollapsibleSection>

        {/* SECTION 11: Energy & Sustainability */}
        <CollapsibleSection title="Energy & Sustainability">
          <FieldRow>
            <FieldGroup label="Energy Rating">
              <Input value={energyRating} onChange={(e) => setEnergyRating(e.target.value)} placeholder="e.g. A+" maxLength={20} />
            </FieldGroup>
            <FieldGroup label="Heating Type">
              <Input value={heatingType} onChange={(e) => setHeatingType(e.target.value)} placeholder="e.g. Underfloor heating" maxLength={100} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Cooling System">
              <Input value={coolingSystem} onChange={(e) => setCoolingSystem(e.target.value)} placeholder="e.g. Central AC" maxLength={100} />
            </FieldGroup>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={solarPanels} onCheckedChange={(v) => setSolarPanels(!!v)} />
                <span className="text-sm">Solar panels</span>
              </label>
            </div>
          </FieldRow>
        </CollapsibleSection>

        {/* SECTION 12: Location & Lifestyle */}
        <CollapsibleSection title="Location & Lifestyle">
          <FieldRow>
            <FieldGroup label="Distance to City Center">
              <Input value={distanceCity} onChange={(e) => setDistanceCity(e.target.value)} placeholder="e.g. 15 min" maxLength={50} />
            </FieldGroup>
            <FieldGroup label="Distance to Airport">
              <Input value={distanceAirport} onChange={(e) => setDistanceAirport(e.target.value)} placeholder="e.g. 30 min" maxLength={50} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Nearby Beaches">
              <Input value={nearbyBeaches} onChange={(e) => setNearbyBeaches(e.target.value)} placeholder="e.g. Paloma Beach (5 min)" maxLength={200} />
            </FieldGroup>
            <FieldGroup label="Golf Courses">
              <Input value={golfCourses} onChange={(e) => setGolfCourses(e.target.value)} placeholder="e.g. Monte-Carlo Golf Club" maxLength={200} />
            </FieldGroup>
          </FieldRow>
          <FieldRow>
            <FieldGroup label="Marinas">
              <Input value={marinas} onChange={(e) => setMarinas(e.target.value)} placeholder="e.g. Port de Saint-Jean" maxLength={200} />
            </FieldGroup>
            <FieldGroup label="Schools">
              <Input value={schools} onChange={(e) => setSchools(e.target.value)} placeholder="e.g. International School of Nice" maxLength={200} />
            </FieldGroup>
          </FieldRow>
        </CollapsibleSection>



        {/* SECTION 14: Contact & Viewings */}
        <CollapsibleSection title="Contact & Viewings" subtitle="Recommended">
          <FieldRow>
            <FieldGroup label="Preferred Contact Method">
              <Select value={contactMethod} onValueChange={setContactMethod}>
                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                <SelectContent>
                  {CONTACT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Viewing Type">
              <Select value={viewingType} onValueChange={setViewingType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {VIEWING_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldGroup>
          </FieldRow>
          <FieldGroup label="Additional Notes for Buyers">
            <Textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Any additional information for prospective buyers..." rows={3} maxLength={1000} />
          </FieldGroup>
        </CollapsibleSection>
      </div>

      {/* Submit */}
      <div className="pt-8 pb-4 flex gap-3">
        <Button type="submit" disabled={isSubmitting} className="btn-luxury uppercase tracking-widest text-xs w-full sm:w-auto px-12 py-6">
          {isSubmitting ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{editingListing ? "Saving..." : isAdminMode ? "Publishing..." : "Submitting..."}</>
          ) : editingListing ? "Save Changes" : isAdminMode ? "Publish Listing" : "Submit for Review"}
        </Button>
        {editingListing && onCancelEdit && (
          <Button type="button" variant="outline" onClick={onCancelEdit} className="py-6">Cancel</Button>
        )}
      </div>
    </form>
  );
};

export default RealEstateForm;
