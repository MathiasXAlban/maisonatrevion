import { useState } from "react";
import { Upload, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ImageUploadGridProps {
  existingImages: string[];
  newFiles: File[];
  onExistingRemove: (index: number) => void;
  onFilesAdd: (files: File[]) => void;
  onFileRemove: (index: number) => void;
  onExistingReorder?: (from: number, to: number) => void;
  onFileReorder?: (from: number, to: number) => void;
  maxImages?: number;
  coverLabel?: boolean;
}

const ImageUploadGrid = ({
  existingImages,
  newFiles,
  onExistingRemove,
  onFilesAdd,
  onFileRemove,
  onExistingReorder,
  onFileReorder,
  maxImages = 20,
  coverLabel = true,
}: ImageUploadGridProps) => {
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const valid = files.filter((f) => f.type.startsWith("image/") && f.size <= 10 * 1024 * 1024);
    if (valid.length !== files.length) {
      toast({ title: "Some files skipped", description: "Only images under 10MB are accepted.", variant: "destructive" });
    }
    const totalCurrent = existingImages.length + newFiles.length;
    const allowed = valid.slice(0, maxImages - totalCurrent);
    if (allowed.length > 0) onFilesAdd(allowed);
  };

  const totalImages = existingImages.length + newFiles.length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {existingImages.map((url, i) => (
          <div key={url} className="relative aspect-square overflow-hidden border border-border bg-muted group/img">
            <img src={url} alt="" className="w-full h-full object-cover" />
            {coverLabel && i === 0 && (
              <span className="absolute top-1.5 left-1.5 text-[10px] uppercase tracking-wider bg-accent text-accent-foreground px-1.5 py-0.5 font-medium">Cover</span>
            )}
            <button type="button" onClick={() => onExistingRemove(i)} className="absolute top-1.5 right-1.5 bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors">
              <X className="h-3 w-3" />
            </button>
            {/* Reorder arrows */}
            {onExistingReorder && existingImages.length > 1 && (
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity">
                {i > 0 && (
                  <button type="button" onClick={() => onExistingReorder(i, i - 1)} className="bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors" aria-label="Move left">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                {i < existingImages.length - 1 && (
                  <button type="button" onClick={() => onExistingReorder(i, i + 1)} className="bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors" aria-label="Move right">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {newFiles.map((file, i) => (
          <div key={i} className="relative aspect-square overflow-hidden border border-border bg-muted group/img">
            <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
            {coverLabel && existingImages.length === 0 && i === 0 && (
              <span className="absolute top-1.5 left-1.5 text-[10px] uppercase tracking-wider bg-accent text-accent-foreground px-1.5 py-0.5 font-medium">Cover</span>
            )}
            <button type="button" onClick={() => onFileRemove(i)} className="absolute top-1.5 right-1.5 bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors">
              <X className="h-3 w-3" />
            </button>
            {/* Reorder arrows */}
            {onFileReorder && newFiles.length > 1 && (
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity">
                {i > 0 && (
                  <button type="button" onClick={() => onFileReorder(i, i - 1)} className="bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors" aria-label="Move left">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                {i < newFiles.length - 1 && (
                  <button type="button" onClick={() => onFileReorder(i, i + 1)} className="bg-foreground/70 text-background rounded-full p-0.5 hover:bg-foreground transition-colors" aria-label="Move right">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {totalImages < maxImages && (
          <label className="aspect-square border-2 border-dashed border-border hover:border-accent transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5">
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Add</span>
            <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{totalImages} of {maxImages} images · First image is the cover</p>
    </div>
  );
};

export default ImageUploadGrid;
