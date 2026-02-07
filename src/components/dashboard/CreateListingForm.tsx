import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Loader2, Upload, X, CheckCircle2 } from "lucide-react";

interface CreateListingFormProps {
  onSuccess: () => void;
  defaultCategory?: string;
  editingListing?: {
    id: string;
    title: string;
    category: string;
    description: string | null;
    price: number | null;
    location: string | null;
    images: string[] | null;
  } | null;
  onCancelEdit?: () => void;
}

const CATEGORIES = [
  { value: "real_estate", label: "Real Estate" },
  { value: "automobiles", label: "Automobiles" },
  { value: "timepieces", label: "Timepieces" },
];

const CreateListingForm = ({ onSuccess, defaultCategory, editingListing, onCancelEdit }: CreateListingFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(defaultCategory || "");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (editingListing) {
      setTitle(editingListing.title);
      setCategory(editingListing.category);
      setDescription(editingListing.description || "");
      setPrice(editingListing.price?.toString() || "");
      setLocation(editingListing.location || "");
      setExistingImages(editingListing.images || []);
      setSubmitted(false);
    }
  }, [editingListing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((f) => f.type.startsWith("image/") && f.size <= 10 * 1024 * 1024);
    if (validFiles.length !== files.length) {
      toast({ title: "Some files were skipped", description: "Only images under 10MB are accepted.", variant: "destructive" });
    }
    setImageFiles((prev) => [...prev, ...validFiles].slice(0, 10));
  };

  const removeFile = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!user) return [];
    const urls: string[] = [...existingImages];

    for (const file of imageFiles) {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("listing-images")
        .upload(path, file);

      if (error) {
        console.error("Upload error:", error);
        continue;
      }

      const { data: urlData } = supabase.storage
        .from("listing-images")
        .getPublicUrl(path);

      urls.push(urlData.publicUrl);
    }

    return urls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) return;
    if (!title.trim() || !category) {
      setError("Title and category are required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const imageUrls = await uploadImages();
      const priceValue = price ? parseFloat(price) : null;

      if (editingListing) {
        const { error: updateError } = await supabase
          .from("listings")
          .update({
            title: title.trim(),
            category,
            description: description.trim() || null,
            price: priceValue,
            location: location.trim() || null,
            images: imageUrls.length > 0 ? imageUrls : null,
          })
          .eq("id", editingListing.id);

        if (updateError) throw updateError;

        toast({ title: "Listing updated", description: "Your changes have been saved." });
        onCancelEdit?.();
      } else {
        const { error: insertError } = await supabase
          .from("listings")
          .insert({
            title: title.trim(),
            category,
            description: description.trim() || null,
            price: priceValue,
            location: location.trim() || null,
            images: imageUrls.length > 0 ? imageUrls : null,
            user_id: user.id,
            status: "pending",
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
      <div className="text-center py-12 space-y-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-accent" />
        </div>
        <h3 className="font-serif text-2xl text-foreground">Listing Submitted</h3>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Your listing has been submitted for review. You'll be notified once it's approved.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setSubmitted(false);
            setTitle("");
            setCategory("");
            setDescription("");
            setPrice("");
            setLocation("");
            setImageFiles([]);
            setExistingImages([]);
          }}
        >
          Create Another Listing
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 p-4 bg-destructive/5 border border-destructive/20 rounded text-destructive text-sm">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 1962 Ferrari 250 GT" required maxLength={200} />
        </div>

        {!defaultCategory && (
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your listing..." rows={4} maxLength={2000} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="price">Price (USD)</Label>
          <Input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 500000" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. London, United Kingdom" maxLength={200} />
        </div>
      </div>

      {/* Image Upload */}
      <div className="space-y-3">
        <Label>Images (up to 10)</Label>

        {/* Existing images */}
        {existingImages.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {existingImages.map((url, i) => (
              <div key={url} className="relative w-24 h-24 rounded overflow-hidden border border-border">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeExistingImage(i)} className="absolute top-1 right-1 bg-foreground/70 text-background rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* New files preview */}
        {imageFiles.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {imageFiles.map((file, i) => (
              <div key={i} className="relative w-24 h-24 rounded overflow-hidden border border-border">
                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeFile(i)} className="absolute top-1 right-1 bg-foreground/70 text-background rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-6 cursor-pointer hover:border-accent transition-colors">
          <Upload className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Click to upload images</span>
          <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting} className="btn-luxury uppercase tracking-widest text-xs">
          {isSubmitting ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{editingListing ? "Saving..." : "Submitting..."}</>
          ) : editingListing ? "Save Changes" : "Submit for Review"}
        </Button>
        {editingListing && onCancelEdit && (
          <Button type="button" variant="outline" onClick={onCancelEdit}>Cancel</Button>
        )}
      </div>
    </form>
  );
};

export default CreateListingForm;
