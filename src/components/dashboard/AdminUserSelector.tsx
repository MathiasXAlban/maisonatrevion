import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, User, Loader2 } from "lucide-react";

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
}

interface AdminUserSelectorProps {
  selectedUserId: string;
  onUserChange: (userId: string) => void;
}

const AdminUserSelector = ({ selectedUserId, onUserChange }: AdminUserSelectorProps) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchProfiles = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProfiles(data);
      }
      setIsLoading(false);
    };
    fetchProfiles();
  }, []);

  const filtered = profiles.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.email.toLowerCase().includes(q) ||
      (p.full_name && p.full_name.toLowerCase().includes(q))
    );
  });

  const selectedProfile = profiles.find((p) => p.id === selectedUserId);

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-blue-600" />
        <Label className="text-sm font-semibold text-blue-900">
          Publish as User <span className="text-destructive ml-0.5">*</span>
        </Label>
      </div>
      <p className="text-xs text-blue-700">
        Select the user account this listing will belong to. They will see it in their dashboard and can manage it.
      </p>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading users…
        </div>
      ) : (
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="pl-9 bg-white"
            />
          </div>

          {isOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
              <div className="absolute z-20 w-full mt-1 bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="p-3 text-sm text-muted-foreground text-center">No users found</div>
                ) : (
                  filtered.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onUserChange(p.id);
                        setSearch("");
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors flex items-center justify-between ${
                        p.id === selectedUserId ? "bg-blue-50" : ""
                      }`}
                    >
                      <div>
                        <span className="font-medium text-slate-900">{p.full_name || "No name"}</span>
                        <span className="text-slate-500 ml-2">{p.email}</span>
                      </div>
                      {p.id === selectedUserId && (
                        <span className="text-xs text-blue-600 font-medium">Selected</span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </>
          )}

          {selectedProfile && (
            <div className="mt-2 flex items-center gap-2 text-sm bg-white border rounded px-3 py-2">
              <User className="h-3.5 w-3.5 text-blue-600" />
              <span className="font-medium text-slate-900">{selectedProfile.full_name || "No name"}</span>
              <span className="text-slate-500">{selectedProfile.email}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminUserSelector;
