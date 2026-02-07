import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, MailOpen, Trash2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const AdminContactInquiries = () => {
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchInquiries = async () => {
    try {
      const { data, error } = await (supabase
        .from("contact_inquiries" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      setInquiries(data || []);
    } catch (error) {
      console.error("Error fetching contact inquiries:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchInquiries(); }, []);

  const toggleRead = async (inquiry: ContactInquiry) => {
    try {
      const { error } = await (supabase
        .from("contact_inquiries" as any)
        .update({ is_read: !inquiry.is_read })
        .eq("id", inquiry.id) as any);
      if (error) throw error;
      setInquiries(prev => prev.map(i => i.id === inquiry.id ? { ...i, is_read: !i.is_read } : i));
    } catch {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  };

  const deleteInquiry = async (id: string) => {
    try {
      const { error } = await (supabase
        .from("contact_inquiries" as any)
        .delete()
        .eq("id", id) as any);
      if (error) throw error;
      setInquiries(prev => prev.filter(i => i.id !== id));
      toast({ title: "Deleted", description: "Inquiry removed." });
    } catch {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
  };

  const unreadCount = inquiries.filter(i => !i.is_read).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Contact Inquiries</h1>
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contact Inquiries</h1>
          <p className="text-slate-500 mt-1">
            {inquiries.length} total · {unreadCount} unread
          </p>
        </div>
      </div>

      {inquiries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            No contact inquiries yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inquiry) => (
            <Card
              key={inquiry.id}
              className={`cursor-pointer transition-colors ${!inquiry.is_read ? "border-blue-200 bg-blue-50/30" : ""}`}
              onClick={() => {
                setExpandedId(expandedId === inquiry.id ? null : inquiry.id);
                if (!inquiry.is_read) toggleRead(inquiry);
              }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    {inquiry.is_read ? (
                      <MailOpen className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    ) : (
                      <Mail className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <CardTitle className="text-base font-semibold truncate">
                        {inquiry.subject}
                      </CardTitle>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {inquiry.name} · {inquiry.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!inquiry.is_read && <Badge variant="secondary" className="bg-blue-100 text-blue-700">New</Badge>}
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(inquiry.created_at), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              </CardHeader>

              {expandedId === inquiry.id && (
                <CardContent className="pt-2 border-t border-slate-100">
                  <div className="space-y-4">
                    {inquiry.phone && (
                      <p className="text-sm text-slate-600">
                        <span className="font-medium">Phone:</span> {inquiry.phone}
                      </p>
                    )}
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {inquiry.message}
                    </p>
                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => { e.stopPropagation(); window.open(`mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.subject)}`); }}
                      >
                        <Mail className="h-4 w-4 mr-1" /> Reply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => { e.stopPropagation(); toggleRead(inquiry); }}
                      >
                        Mark as {inquiry.is_read ? "unread" : "read"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={(e) => { e.stopPropagation(); deleteInquiry(inquiry.id); }}
                      >
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminContactInquiries;
