import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, Trash2, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type InquiryStatus = "new" | "read" | "replied" | "archived";

interface ConciergeInquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: InquiryStatus;
  admin_notes: string | null;
  created_at: string;
}

const statusConfig: Record<InquiryStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-blue-100 text-blue-800" },
  read: { label: "Read", className: "bg-slate-100 text-slate-600" },
  replied: { label: "Replied", className: "bg-green-100 text-green-800" },
  archived: { label: "Archived", className: "bg-slate-100 text-slate-400" },
};

const AdminConciergeInquiries = () => {
  const [inquiries, setInquiries] = useState<ConciergeInquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState<string | null>(null);
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const fetchInquiries = async () => {
    try {
      const { data, error } = await (supabase
        .from("concierge_inquiries" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      setInquiries(data || []);
      const notes: Record<string, string> = {};
      (data || []).forEach((i: ConciergeInquiry) => {
        notes[i.id] = i.admin_notes || "";
      });
      setLocalNotes(notes);
    } catch (err) {
      console.error("Error fetching concierge inquiries:", err);
      toast({ title: "Error", description: "Failed to load inquiries.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchInquiries(); }, []);

  const updateStatus = async (id: string, status: InquiryStatus) => {
    try {
      const { error } = await (supabase
        .from("concierge_inquiries" as any)
        .update({ status })
        .eq("id", id) as any);
      if (error) throw error;
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  };

  const handleExpand = (id: string, currentStatus: InquiryStatus) => {
    const isOpening = expandedId !== id;
    setExpandedId(isOpening ? id : null);
    if (isOpening && currentStatus === "new") {
      updateStatus(id, "read");
    }
  };

  const saveNotes = async (id: string) => {
    setSavingNotes(id);
    try {
      const { error } = await (supabase
        .from("concierge_inquiries" as any)
        .update({ admin_notes: localNotes[id] || null })
        .eq("id", id) as any);
      if (error) throw error;
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, admin_notes: localNotes[id] || null } : i))
      );
      toast({ title: "Saved", description: "Notes saved." });
    } catch {
      toast({ title: "Error", description: "Failed to save notes.", variant: "destructive" });
    } finally {
      setSavingNotes(null);
    }
  };

  const deleteInquiry = async (id: string) => {
    try {
      const { error } = await (supabase
        .from("concierge_inquiries" as any)
        .delete()
        .eq("id", id) as any);
      if (error) throw error;
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (expandedId === id) setExpandedId(null);
      toast({ title: "Deleted", description: "Inquiry removed." });
    } catch {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
  };

  const filtered =
    statusFilter === "all" ? inquiries : inquiries.filter((i) => i.status === statusFilter);

  const newCount = inquiries.filter((i) => i.status === "new").length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Inquiries</h1>
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inquiries</h1>
          <p className="text-slate-500 mt-1">
            {inquiries.length} total · {newCount} new
          </p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            {statusFilter === "all" ? "No inquiries yet." : `No ${statusFilter} inquiries.`}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => {
            const isExpanded = expandedId === inq.id;
            const cfg = statusConfig[inq.status];
            return (
              <Card
                key={inq.id}
                className={inq.status === "new" ? "border-blue-200 bg-blue-50/20" : ""}
              >
                {/* Header row */}
                <CardHeader
                  className="pb-3 cursor-pointer"
                  onClick={() => handleExpand(inq.id, inq.status)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <CardTitle className="text-base font-semibold">{inq.name}</CardTitle>
                        <Badge variant="secondary" className={`text-xs ${cfg.className}`}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 truncate">{inq.message}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(inq.created_at), "MMM d, yyyy")}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                {/* Expanded detail */}
                {isExpanded && (
                  <CardContent className="pt-0 border-t border-slate-100 space-y-6">

                    {/* Message */}
                    <div className="pt-4">
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-2">Message</p>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {inq.message}
                      </p>
                    </div>

                    {/* Contact details */}
                    <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-3">Contact</p>
                      <p className="text-sm font-medium text-slate-900">{inq.name}</p>
                      <p className="text-sm text-slate-600">{inq.email}</p>
                      {inq.phone && <p className="text-sm text-slate-600">{inq.phone}</p>}
                    </div>

                    {/* Quick actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(
                            `mailto:${inq.email}?subject=Re: Your Maison Atrévion Enquiry`
                          )
                        }
                      >
                        <Mail className="h-4 w-4 mr-1" />
                        Reply by email
                      </Button>
                      {inq.phone && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`tel:${inq.phone}`)}
                        >
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                      )}
                    </div>

                    {/* Status */}
                    <div className="flex items-center gap-3">
                      <p className="text-xs tracking-widest uppercase text-slate-400">Status</p>
                      <Select
                        value={inq.status}
                        onValueChange={(v) => updateStatus(inq.id, v as InquiryStatus)}
                      >
                        <SelectTrigger className="w-36 h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="read">Read</SelectItem>
                          <SelectItem value="replied">Replied</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Internal notes */}
                    <div>
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-2">
                        Internal notes
                      </p>
                      <Textarea
                        value={localNotes[inq.id] ?? ""}
                        onChange={(e) =>
                          setLocalNotes((prev) => ({ ...prev, [inq.id]: e.target.value }))
                        }
                        placeholder="Add private notes about this inquiry…"
                        rows={3}
                        className="text-sm resize-none"
                      />
                      <Button
                        size="sm"
                        className="mt-2"
                        disabled={savingNotes === inq.id}
                        onClick={() => saveNotes(inq.id)}
                      >
                        {savingNotes === inq.id ? "Saving…" : "Save notes"}
                      </Button>
                    </div>

                    {/* Delete */}
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteInquiry(inq.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete inquiry
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminConciergeInquiries;
