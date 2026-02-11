import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2, Eye, EyeOff, Mail } from "lucide-react";

const AccountSettings = () => {
  const { user, profile, refreshProfile } = useAuth();

  // Profile fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSendingEmailChange, setIsSendingEmailChange] = useState(false);
  const [emailChangeSent, setEmailChangeSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone((profile as any).phone || "");
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (fullName.trim().length > 100) {
      toast({ title: "Name must be less than 100 characters", variant: "destructive" });
      return;
    }
    if (phone && phone.length > 30) {
      toast({ title: "Phone number is too long", variant: "destructive" });
      return;
    }

    setIsSavingProfile(true);
    try {
      const { error } = await (supabase
        .from("profiles" as any)
        .update({ full_name: fullName.trim(), phone: phone.trim() || null })
        .eq("id", user?.id) as any);

      if (error) {
        toast({ title: "Failed to update profile", description: error.message, variant: "destructive" });
        return;
      }

      await refreshProfile();
      toast({ title: "Profile updated successfully" });
    } catch {
      toast({ title: "An unexpected error occurred", variant: "destructive" });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: "All fields are required", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "New password must be at least 6 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "New passwords do not match", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email ?? "",
        password: currentPassword,
      });
      if (signInError) {
        toast({ title: "Current password is incorrect", variant: "destructive" });
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        toast({ title: "Failed to update password", description: updateError.message, variant: "destructive" });
        return;
      }

      toast({ title: "Password updated successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast({ title: "An unexpected error occurred", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendEmailChange = async () => {
    setIsSendingEmailChange(true);
    try {
      const redirectUrl = `${window.location.origin}/change-email`;
      const response = await supabase.functions.invoke("send-email-change-verification", {
        body: { redirectUrl },
      });

      if (response.error) {
        toast({ title: "Failed to send verification email", variant: "destructive" });
        return;
      }

      const result = response.data;
      if (result?.error) {
        toast({ title: result.error, variant: "destructive" });
        return;
      }

      setEmailChangeSent(true);
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) { clearInterval(interval); return 0; }
          return prev - 1;
        });
      }, 1000);
      toast({ title: "Verification email sent", description: "Check your inbox for the verification link." });
    } catch {
      toast({ title: "An unexpected error occurred", variant: "destructive" });
    } finally {
      setIsSendingEmailChange(false);
    }
  };

  return (
    <div className="max-w-md space-y-12">
      {/* Email Section */}
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl text-foreground mb-1">Email Address</h2>
          <p className="text-sm text-muted-foreground">Change your account email address</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Current Email</Label>
            <Input type="email" value={user?.email || ""} disabled className="bg-muted" />
          </div>

          {emailChangeSent ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 border border-border/50 bg-muted/30 rounded-md">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Verification email sent</p>
                  <p>Check your inbox and click the link to proceed with changing your email address.</p>
                </div>
              </div>
              <Button
                onClick={handleSendEmailChange}
                disabled={isSendingEmailChange || resendCooldown > 0}
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
              >
                {isSendingEmailChange ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend verification email"}
              </Button>
            </div>
          ) : (
            <Button
              onClick={handleSendEmailChange}
              disabled={isSendingEmailChange}
              variant="outline"
              className="w-full"
            >
              {isSendingEmailChange ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
              Change Email Address
            </Button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border/50" />

      {/* Profile Section */}
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl text-foreground mb-1">Profile</h2>
          <p className="text-sm text-muted-foreground">Update your personal information</p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full-name">Full Name</Label>
            <Input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +1 555 123 4567"
            />
            <p className="text-xs text-muted-foreground">Optional. No verification required.</p>
          </div>

          <Button type="submit" disabled={isSavingProfile} className="w-full">
            {isSavingProfile ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Profile
          </Button>
        </form>
      </div>

      {/* Divider */}
      <div className="border-t border-border/50" />

      {/* Password Section */}
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl text-foreground mb-1">Change Password</h2>
          <p className="text-sm text-muted-foreground">Update your account password</p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AccountSettings;
