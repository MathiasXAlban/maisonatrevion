import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Eye, Trash2, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface Report {
  id: string;
  listing_id: string;
  email: string;
  phone: string | null;
  reason: string;
  is_reviewed: boolean;
  created_at: string;
  listing_title?: string;
}

const AdminReportedListings = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const { toast } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    const { data, error } = await (supabase.from("listing_reports" as any).select("*").order("created_at", { ascending: false }) as any);

    if (error) {
      toast({ title: "Error", description: "Failed to load reports.", variant: "destructive" });
      setLoading(false);
      return;
    }

    // Fetch listing titles
    const listingIds = [...new Set((data as Report[]).map((r) => r.listing_id))];
    const { data: listings } = await supabase.from("listings").select("id, title").in("id", listingIds);
    const titleMap = new Map((listings || []).map((l) => [l.id, l.title]));

    setReports(
      (data as Report[]).map((r) => ({
        ...r,
        listing_title: titleMap.get(r.listing_id) || "Unknown Listing",
      }))
    );
    setLoading(false);
  };

  useEffect(() => { fetchReports(); }, []);

  const markReviewed = async (id: string) => {
    await (supabase.from("listing_reports" as any).update({ is_reviewed: true } as any).eq("id", id) as any);
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, is_reviewed: true } : r)));
    if (selectedReport?.id === id) setSelectedReport({ ...selectedReport, is_reviewed: true });
  };

  const deleteReport = async (id: string) => {
    await (supabase.from("listing_reports" as any).delete().eq("id", id) as any);
    setReports((prev) => prev.filter((r) => r.id !== id));
    if (selectedReport?.id === id) setSelectedReport(null);
    toast({ title: "Report deleted" });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reported Listings</h1>
          <p className="text-slate-500 text-sm mt-1">
            Review listings that have been flagged by users
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          {reports.filter((r) => !r.is_reviewed).length} unreviewed
        </Badge>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading reports…</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p>No reports yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100">
          {reports.map((report) => (
            <div key={report.id} className="flex items-start gap-4 p-4 hover:bg-slate-50 transition-colors">
              <div className="mt-1">
                {report.is_reviewed ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 truncate">{report.listing_title}</p>
                <p className="text-sm text-slate-500 mt-0.5">
                  Reported by {report.email} · {new Date(report.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <p className="text-sm text-slate-600 mt-1 line-clamp-2">{report.reason}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  title="View report details"
                  onClick={() => setSelectedReport(report)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                <Link to={`/listing/${report.listing_id}`} target="_blank">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    Review Listing
                  </Button>
                </Link>
                {!report.is_reviewed && (
                  <Button variant="outline" size="sm" onClick={() => markReviewed(report.id)}>
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                    Mark Reviewed
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteReport(report.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Report detail dialog */}
      <Dialog open={!!selectedReport} onOpenChange={(o) => !o && setSelectedReport(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4 mt-2">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Listing</p>
                <Link to={`/listing/${selectedReport.listing_id}`} target="_blank" className="text-blue-600 hover:underline font-medium">
                  {selectedReport.listing_title}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Reporter Email</p>
                  <p className="text-sm">{selectedReport.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Phone</p>
                  <p className="text-sm">{selectedReport.phone || "—"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Submitted</p>
                <p className="text-sm">
                  {new Date(selectedReport.created_at).toLocaleString("en-US", {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Reason</p>
                <p className="text-sm whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-slate-100">
                  {selectedReport.reason}
                </p>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                {!selectedReport.is_reviewed && (
                  <Button variant="outline" onClick={() => markReviewed(selectedReport.id)}>
                    <CheckCircle className="w-4 h-4 mr-1.5" />
                    Mark Reviewed
                  </Button>
                )}
                <Link to={`/listing/${selectedReport.listing_id}`} target="_blank">
                  <Button>
                    <Eye className="w-4 h-4 mr-1.5" />
                    Review Listing
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminReportedListings;
