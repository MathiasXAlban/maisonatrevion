import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ReportListingDialogProps {
  listingId: string;
  listingTitle: string;
  variant?: "icon" | "full";
}

const ReportListingDialog = ({ listingId, listingTitle, variant = "full" }: ReportListingDialogProps) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !reason.trim()) return;

    setSubmitting(true);
    const { error } = await supabase.from("listing_reports" as any).insert({
      listing_id: listingId,
      email: email.trim(),
      phone: phone.trim() || null,
      reason: reason.trim(),
    } as any);

    setSubmitting(false);

    if (error) {
      toast({ title: "Error", description: "Failed to submit report. Please try again.", variant: "destructive" });
      return;
    }

    toast({ title: "Report Submitted", description: "Thank you. Our team will review this listing." });
    setEmail("");
    setPhone("");
    setReason("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === "icon" ? (
          <button
            className="flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors"
            title="Report Listing"
          >
            <Flag className="w-3.5 h-3.5" />
            Report
          </button>
        ) : (
          <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive gap-1.5">
            <Flag className="w-3.5 h-3.5" />
            Report Listing
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Report Listing</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Report "<span className="font-medium text-foreground">{listingTitle}</span>" for review by our team.
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="report-email">Email *</Label>
            <Input
              id="report-email"
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-phone">Phone Number</Label>
            <Input
              id="report-phone"
              type="tel"
              maxLength={30}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-reason">Reason for Report *</Label>
            <Textarea
              id="report-reason"
              required
              maxLength={1000}
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please describe why you are reporting this listing..."
            />
          </div>
          <Button
            type="submit"
            disabled={submitting || !email.trim() || !reason.trim()}
            className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {submitting ? "Submitting…" : "Submit Report"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReportListingDialog;
