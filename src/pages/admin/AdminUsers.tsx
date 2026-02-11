import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  UserPlus,
  KeyRound,
  Mail,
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
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordUser, setPasswordUser] = useState<UserWithRole | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [emailUser, setEmailUser] = useState<UserWithRole | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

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
      const response = await supabase.functions.invoke("admin-delete-user", {
        body: { user_id: userId },
      });
      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);

      toast({
        title: "Success",
        description: "User account deleted",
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

  const createUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) {
      toast({ title: "Error", description: "All fields are required.", variant: "destructive" });
      return;
    }
    if (newUserPassword.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    setIsCreating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await supabase.functions.invoke("admin-create-user", {
        body: { email: newUserEmail.trim(), password: newUserPassword, full_name: newUserName.trim() },
      });
      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);
      toast({ title: "Success", description: `User ${newUserEmail.trim()} created successfully.` });
      setShowCreateDialog(false);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      fetchUsers();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to create user.", variant: "destructive" });
    } finally {
      setIsCreating(false);
    }
  };

  const resetPassword = async () => {
    if (!passwordUser || !newPassword.trim()) return;
    if (newPassword.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    setIsResettingPassword(true);
    try {
      const response = await supabase.functions.invoke("admin-reset-password", {
        body: { user_id: passwordUser.id, new_password: newPassword },
      });
      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);
      toast({ title: "Success", description: `Password updated for ${passwordUser.email}.` });
      setShowPasswordDialog(false);
      setPasswordUser(null);
      setNewPassword("");
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to reset password.", variant: "destructive" });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const changeEmail = async () => {
    if (!emailUser || !newEmail.trim()) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail.trim())) {
      toast({ title: "Error", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setIsChangingEmail(true);
    try {
      const response = await supabase.functions.invoke("admin-change-email", {
        body: { user_id: emailUser.id, new_email: newEmail.trim() },
      });
      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);
      toast({ title: "Success", description: `Email updated for ${emailUser.full_name || emailUser.email}.` });
      setShowEmailDialog(false);
      setEmailUser(null);
      setNewEmail("");
      fetchUsers();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to change email.", variant: "destructive" });
    } finally {
      setIsChangingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-slate-500 mt-1">Manage registered users</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Create User
        </Button>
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
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/listings?user=${user.id}&userName=${encodeURIComponent(user.full_name || user.email)}`)}
                        title="Manage listings"
                      >
                        <Package className="h-4 w-4 text-slate-600" />
                      </Button>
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
                              setEmailUser(user);
                              setNewEmail(user.email);
                              setShowEmailDialog(true);
                            }}
                            title="Change email"
                          >
                            <Mail className="h-4 w-4 text-amber-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setPasswordUser(user);
                              setNewPassword("");
                              setShowPasswordDialog(true);
                            }}
                            title="Reset password"
                          >
                            <KeyRound className="h-4 w-4 text-blue-600" />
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

      {/* Create User Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Create a new user account. The user can log in immediately with these credentials.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-user-name">Full Name</Label>
              <Input
                id="new-user-name"
                placeholder="John Doe"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-email">Email</Label>
              <Input
                id="new-user-email"
                type="email"
                placeholder="john@example.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-password">Password</Label>
              <Input
                id="new-user-password"
                type="password"
                placeholder="Minimum 6 characters"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button onClick={createUser} disabled={isCreating}>
              {isCreating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={(open) => { if (!open) { setShowPasswordDialog(false); setPasswordUser(null); setNewPassword(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Set a new password for {passwordUser?.email}. The user will need to use this new password to log in.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="reset-password">New Password</Label>
              <Input
                id="reset-password"
                type="password"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowPasswordDialog(false); setPasswordUser(null); setNewPassword(""); }} disabled={isResettingPassword}>
              Cancel
            </Button>
            <Button onClick={resetPassword} disabled={isResettingPassword || newPassword.length < 6}>
              {isResettingPassword ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <KeyRound className="h-4 w-4 mr-2" />}
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={(open) => { if (!open) { setShowEmailDialog(false); setEmailUser(null); setNewEmail(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Email</DialogTitle>
            <DialogDescription>
              Set a new email address for {emailUser?.full_name || emailUser?.email}. This will take effect immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="change-email">New Email Address</Label>
              <Input
                id="change-email"
                type="email"
                placeholder="newemail@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEmailDialog(false); setEmailUser(null); setNewEmail(""); }} disabled={isChangingEmail}>
              Cancel
            </Button>
            <Button onClick={changeEmail} disabled={isChangingEmail || !newEmail.trim()}>
              {isChangingEmail ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
              Update Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
