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
import {
  Mail,
  Phone,
  Trash2,
  Clock,
  MessageCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type RequestStatus = "new" | "in_progress" | "completed" | "archived";

interface ConciergeRequest {
  id: string;
  category: string;
  desired_item: string;
  budget: string;
  timing: string;
  preferences: string | null;
  name: string;
  email: string;
  phone: string;
  whatsapp: string | null;
  contact_method: string;
  readiness: string;
  status: RequestStatus;
  admin_notes: string | null;
  created_at: string;
}

const statusConfig: Record<RequestStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-blue-100 text-blue-800" },
  in_progress: { label: "In Progress", className: "bg-amber-100 text-amber-800" },
  completed: { label: "Completed", className: "bg-green-100 text-green-800" },
  archived: { label: "Archived", className: "bg-slate-100 text-slate-600" },
};

const AdminConciergeRequests = () => {
  const [requests, setRequests] = useState<ConciergeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState<string | null>(null);
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const fetchRequests = async () => {
    try {
      const { data, error } = await (supabase
        .from("concierge_requests" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      setRequests(data || []);
      const notes: Record<string, string> = {};
      (data || []).forEach((r: ConciergeRequest) => {
        notes[r.id] = r.admin_notes || "";
      });
      setLocalNotes(notes);
    } catch (error) {
      console.error("Error fetching concierge requests:", error);
      toast({ title: "Error", description: "Failed to load requests.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const updateStatus = async (id: string, status: RequestStatus) => {
    try {
      const { error } = await (supabase
        .from("concierge_requests" as any)
        .update({ status })
        .eq("id", id) as any);
      if (error) throw error;
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  };

  const saveNotes = async (id: string) => {
    setSavingNotes(id);
    try {
      const { error } = await (supabase
        .from("concierge_requests" as any)
        .update({ admin_notes: localNotes[id] || null })
        .eq("id", id) as any);
      if (error) throw error;
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, admin_notes: localNotes[id] || null } : r))
      );
      toast({ title: "Saved", description: "Notes saved." });
    } catch {
      toast({ title: "Error", description: "Failed to save notes.", variant: "destructive" });
    } finally {
      setSavingNotes(null);
    }
  };

  const deleteRequest = async (id: string) => {
    try {
      const { error } = await (supabase
        .from("concierge_requests" as any)
        .delete()
        .eq("id", id) as any);
      if (error) throw error;
      setRequests((prev) => prev.filter((r) => r.id !== id));
      if (expandedId === id) setExpandedId(null);
      toast({ title: "Deleted", description: "Request removed." });
    } catch {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
  };

  const filtered =
    statusFilter === "all"
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  const newCount = requests.filter((r) => r.status === "new").length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Concierge Requests</h1>
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Concierge Requests</h1>
          <p className="text-slate-500 mt-1">
            {requests.length} total · {newCount} new
          </p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            {statusFilter === "all" ? "No concierge requests yet." : `No ${statusFilter.replace("_", " ")} requests.`}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => {
            const isExpanded = expandedId === req.id;
            const cfg = statusConfig[req.status];
            return (
              <Card
                key={req.id}
                className={req.status === "new" ? "border-blue-200 bg-blue-50/20" : ""}
              >
                {/* Header row — always visible */}
                <CardHeader
                  className="pb-3 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : req.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <CardTitle className="text-base font-semibold">
                          {req.name}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs font-normal">
                          {req.category}
                        </Badge>
                        <Badge variant="secondary" className={`text-xs ${cfg.className}`}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 truncate">{req.desired_item}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(req.created_at), "MMM d, yyyy")}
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

                    {/* Request detail */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                      <div>
                        <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">Budget</p>
                        <p className="text-sm text-slate-700">{req.budget}</p>
                      </div>
                      <div>
                        <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">Timing</p>
                        <p className="text-sm text-slate-700">{req.timing}</p>
                      </div>
                      <div>
                        <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">Readiness</p>
                        <p className="text-sm text-slate-700">{req.readiness}</p>
                      </div>
                      <div>
                        <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">Preferred contact</p>
                        <p className="text-sm text-slate-700">{req.contact_method}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">What they want</p>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{req.desired_item}</p>
                    </div>

                    {req.preferences && (
                      <div>
                        <p className="text-xs tracking-widest uppercase text-slate-400 mb-1">Preferences & notes</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{req.preferences}</p>
                      </div>
                    )}

                    {/* Contact details */}
                    <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-3">Contact details</p>
                      <p className="text-sm font-medium text-slate-900">{req.name}</p>
                      <p className="text-sm text-slate-600">{req.email}</p>
                      <p className="text-sm text-slate-600">{req.phone}</p>
                      {req.whatsapp && (
                        <p className="text-sm text-slate-600">WhatsApp: {req.whatsapp}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(
                            `mailto:${req.email}?subject=Re: Your Maison Atrévion Concierge Request — ${req.category}`
                          )
                        }
                      >
                        <Mail className="h-4 w-4 mr-1" />
                        Reply by email
                      </Button>
                      {req.whatsapp && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            window.open(
                              `https://wa.me/${req.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                                `Hello ${req.name}, thank you for your enquiry through Maison Atrévion.`
                              )}`
                            )
                          }
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          WhatsApp
                        </Button>
                      )}
                      {req.phone && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`tel:${req.phone}`)}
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
                        value={req.status}
                        onValueChange={(v) => updateStatus(req.id, v as RequestStatus)}
                      >
                        <SelectTrigger className="w-40 h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Internal notes */}
                    <div>
                      <p className="text-xs tracking-widest uppercase text-slate-400 mb-2">Internal notes</p>
                      <Textarea
                        value={localNotes[req.id] ?? ""}
                        onChange={(e) =>
                          setLocalNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder="Add private notes about this request…"
                        rows={3}
                        className="text-sm resize-none"
                      />
                      <Button
                        size="sm"
                        className="mt-2"
                        disabled={savingNotes === req.id}
                        onClick={() => saveNotes(req.id)}
                      >
                        {savingNotes === req.id ? "Saving…" : "Save notes"}
                      </Button>
                    </div>

                    {/* Delete */}
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteRequest(req.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete request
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

export default AdminConciergeRequests;
