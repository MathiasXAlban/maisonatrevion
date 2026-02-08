import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Loader2,
  Shield,
  ShieldOff,
  Ban,
  CheckCircle,
  Trash2,
  Package,
} from "lucide-react";

interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  is_suspended: boolean;
  created_at: string;
  isAdmin: boolean;
  listingCount: number;
}

const AdminUsers = () => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [dialogAction, setDialogAction] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const fetchUsers = async () => {
    try {
      // Fetch all profiles (using type assertion since types may not be updated)
      const { data: profiles, error: profilesError } = await (supabase
        .from("profiles" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);

      if (profilesError) throw profilesError;

      // Fetch admin roles
      const { data: adminRoles, error: rolesError } = await (supabase
        .from("user_roles" as any)
        .select("user_id")
        .eq("role", "admin") as any);

      if (rolesError) throw rolesError;

      const adminUserIds = new Set((adminRoles || []).map((r: any) => r.user_id));

      // Fetch listing counts per user
      const { data: listings, error: listingsError } = await (supabase
        .from("listings" as any)
        .select("user_id") as any);

      if (listingsError) throw listingsError;

      const listingCounts = (listings || []).reduce((acc: Record<string, number>, listing: any) => {
        acc[listing.user_id] = (acc[listing.user_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Combine data
      const usersWithRoles: UserWithRole[] = (profiles || []).map((profile: any) => ({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        phone: profile.phone || null,
        is_suspended: profile.is_suspended,
        created_at: profile.created_at,
        isAdmin: adminUserIds.has(profile.id),
        listingCount: listingCounts[profile.id] || 0,
      }));

      // Filter by search
      const filtered = searchQuery
        ? usersWithRoles.filter(
            (u) =>
              u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
              u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : usersWithRoles;

      setUsers(filtered);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchQuery]);

  const toggleAdmin = async (userId: string, isCurrentlyAdmin: boolean) => {
    setIsProcessing(true);
    try {
      if (isCurrentlyAdmin) {
        // Remove admin role
        const { error } = await (supabase
          .from("user_roles" as any)
          .delete()
          .eq("user_id", userId)
          .eq("role", "admin") as any);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Admin privileges removed",
        });
      } else {
        // Add admin role
        const { error } = await (supabase
          .from("user_roles" as any)
          .insert({
            user_id: userId,
            role: "admin",
          }) as any);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Admin privileges granted",
        });
      }

      fetchUsers();
    } catch (error) {
      console.error("Error toggling admin:", error);
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  const toggleSuspension = async (userId: string, isCurrentlySuspended: boolean) => {
    setIsProcessing(true);
    try {
      const { error } = await (supabase
        .from("profiles" as any)
        .update({ is_suspended: !isCurrentlySuspended })
        .eq("id", userId) as any);

      if (error) throw error;

      toast({
        title: "Success",
        description: isCurrentlySuspended ? "User unsuspended" : "User suspended",
      });

      fetchUsers();
    } catch (error) {
      console.error("Error toggling suspension:", error);
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  const deleteUser = async (userId: string) => {
    setIsProcessing(true);
    try {
      // Note: This only deletes the profile. The auth.users entry
      // needs to be deleted via edge function or admin dashboard
      const { error } = await (supabase
        .from("profiles" as any)
        .delete()
        .eq("id", userId) as any);

      if (error) throw error;

      toast({
        title: "Success",
        description: "User profile deleted",
      });

      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-slate-500 mt-1">Manage registered users</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by email or name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Listings</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                   <TableCell>
                    <div>
                      <p className="font-medium text-slate-900">
                        {user.full_name || "—"}
                      </p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                      {user.phone && (
                        <p className="text-sm text-slate-400">{user.phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.isAdmin ? (
                      <Badge className="bg-purple-100 text-purple-800" variant="secondary">
                        <Shield className="h-3 w-3 mr-1" />
                        Admin
                      </Badge>
                    ) : (
                      <Badge className="bg-slate-100 text-slate-800" variant="secondary">
                        User
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {user.is_suspended ? (
                      <Badge className="bg-red-100 text-red-800" variant="secondary">
                        Suspended
                      </Badge>
                    ) : (
                      <Badge className="bg-green-100 text-green-800" variant="secondary">
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-slate-600">
                      <Package className="h-4 w-4" />
                      {user.listingCount}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Don't allow actions on own account */}
                      {user.id !== currentUser?.id && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setDialogAction("toggleAdmin");
                            }}
                            title={user.isAdmin ? "Remove admin" : "Make admin"}
                          >
                            {user.isAdmin ? (
                              <ShieldOff className="h-4 w-4 text-purple-600" />
                            ) : (
                              <Shield className="h-4 w-4 text-slate-400" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setDialogAction("toggleSuspend");
                            }}
                            title={user.is_suspended ? "Unsuspend" : "Suspend"}
                          >
                            {user.is_suspended ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <Ban className="h-4 w-4 text-yellow-600" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setDialogAction("delete");
                            }}
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={!!dialogAction}
        onOpenChange={() => {
          setDialogAction(null);
          setSelectedUser(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogAction === "toggleAdmin" &&
                (selectedUser?.isAdmin ? "Remove Admin Privileges" : "Grant Admin Privileges")}
              {dialogAction === "toggleSuspend" &&
                (selectedUser?.is_suspended ? "Unsuspend User" : "Suspend User")}
              {dialogAction === "delete" && "Delete User"}
            </DialogTitle>
            <DialogDescription>
              {dialogAction === "toggleAdmin" &&
                (selectedUser?.isAdmin
                  ? "This user will lose access to the admin panel."
                  : "This user will gain full admin access.")}
              {dialogAction === "toggleSuspend" &&
                (selectedUser?.is_suspended
                  ? "This user will regain access to their account."
                  : "This user will be locked out of their account.")}
              {dialogAction === "delete" &&
                "This action cannot be undone. The user profile and all their data will be deleted."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialogAction(null);
                setSelectedUser(null);
              }}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant={dialogAction === "delete" ? "destructive" : "default"}
              onClick={() => {
                if (!selectedUser) return;
                if (dialogAction === "toggleAdmin") {
                  toggleAdmin(selectedUser.id, selectedUser.isAdmin);
                } else if (dialogAction === "toggleSuspend") {
                  toggleSuspension(selectedUser.id, selectedUser.is_suspended);
                } else if (dialogAction === "delete") {
                  deleteUser(selectedUser.id);
                }
              }}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : dialogAction === "toggleAdmin" ? (
                selectedUser?.isAdmin ? "Remove Admin" : "Make Admin"
              ) : dialogAction === "toggleSuspend" ? (
                selectedUser?.is_suspended ? "Unsuspend" : "Suspend"
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
