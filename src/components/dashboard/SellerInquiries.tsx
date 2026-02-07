import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Mail, MailOpen, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
  listing_id: string;
  listing?: {
    title: string;
    category: string;
    images: string[] | null;
  };
}

const SellerInquiries = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*, listing:listings(title, category, images)")
        .eq("seller_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const mapped = (data || []).map((item: any) => ({
        ...item,
        listing: item.listing
          ? { title: item.listing.title, category: item.listing.category, images: item.listing.images }
          : undefined,
      }));
      setInquiries(mapped);
    } catch (err) {
      console.error("Error fetching inquiries:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const toggleRead = async (inquiry: Inquiry) => {
    const newStatus = !inquiry.is_read;
    try {
      const { error } = await supabase
        .from("inquiries")
        .update({ is_read: newStatus })
        .eq("id", inquiry.id);

      if (error) throw error;

      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiry.id ? { ...i, is_read: newStatus } : i))
      );
    } catch {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const unreadCount = inquiries.filter((i) => !i.is_read).length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = diffMs / (1000 * 60 * 60);

    if (diffHrs < 1) return "Just now";
    if (diffHrs < 24) return `${Math.floor(diffHrs)}h ago`;
    if (diffHrs < 48) return "Yesterday";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (inquiries.length === 0) {
    return (
      <div className="text-center py-12 space-y-2">
        <Mail className="h-10 w-10 mx-auto text-muted-foreground/40" />
        <p className="text-muted-foreground">No inquiries yet.</p>
        <p className="text-sm text-muted-foreground/60">
          When buyers contact you about your listings, their messages will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <p className="text-sm text-muted-foreground">
          You have <span className="font-medium text-foreground">{unreadCount}</span> unread{" "}
          {unreadCount === 1 ? "inquiry" : "inquiries"}
        </p>
      )}

      {inquiries.map((inquiry) => {
        const isExpanded = expandedId === inquiry.id;
        return (
          <div
            key={inquiry.id}
            className={`border rounded bg-card transition-colors ${
              !inquiry.is_read ? "border-accent/30 bg-accent/5" : "border-border/50"
            }`}
          >
            {/* Header row */}
            <button
              type="button"
              onClick={() => toggleExpand(inquiry.id)}
              className="w-full flex items-center gap-4 p-4 text-left"
            >
              {/* Read indicator */}
              <div className="flex-shrink-0">
                {inquiry.is_read ? (
                  <MailOpen className="h-5 w-5 text-muted-foreground/40" />
                ) : (
                  <Mail className="h-5 w-5 text-accent" />
                )}
              </div>

              {/* Listing thumbnail */}
              {inquiry.listing?.images?.[0] && (
                <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 hidden sm:block">
                  <img src={inquiry.listing.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${!inquiry.is_read ? "font-medium text-foreground" : "text-foreground"}`}>
                  {inquiry.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  Re: {inquiry.listing?.title || "Listing"}
                </p>
              </div>

              {/* Date & expand */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(inquiry.created_at)}
                </span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </button>

            {/* Expanded content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-4 border-t border-border/30 pt-4">
                    {/* Contact details */}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Email: </span>
                        <a href={`mailto:${inquiry.email}`} className="text-foreground hover:text-accent transition-colors">
                          {inquiry.email}
                        </a>
                      </div>
                      {inquiry.phone && (
                        <div>
                          <span className="text-muted-foreground">Phone: </span>
                          <a href={`tel:${inquiry.phone}`} className="text-foreground hover:text-accent transition-colors">
                            {inquiry.phone}
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Message */}
                    <div className="bg-muted/30 rounded p-4">
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {inquiry.message}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleRead(inquiry)}
                        className="text-xs"
                      >
                        {inquiry.is_read ? "Mark as unread" : "Mark as read"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="text-xs"
                      >
                        <a href={`mailto:${inquiry.email}?subject=Re: ${inquiry.listing?.title || "Your inquiry"}`}>
                          Reply via email
                        </a>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export default SellerInquiries;
