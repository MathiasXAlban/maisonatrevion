import { useState } from "react";
import { useSearchParams, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2, Mail, CheckCircle } from "lucide-react";

const ChangeEmail = () => {
  const { user, isLoading, refreshProfile, signOut } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = searchParams.get("code");

  const [newEmail, setNewEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: { pathname: `/change-email?code=${code}` } }} replace />;
  }

  if (!code) {
    return <Navigate to="/dashboard?tab=settings" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedNew = newEmail.trim().toLowerCase();
    const trimmedConfirm = confirmEmail.trim().toLowerCase();

    if (!trimmedNew || !trimmedConfirm) {
      toast({ title: "Please fill in both fields", variant: "destructive" });
      return;
    }

    if (trimmedNew !== trimmedConfirm) {
      toast({ title: "Email addresses do not match", variant: "destructive" });
      return;
    }

    if (trimmedNew.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedNew)) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }

    if (trimmedNew === user.email?.toLowerCase()) {
      toast({ title: "New email must be different from your current email", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await supabase.functions.invoke("change-email", {
        body: { code, newEmail: trimmedNew },
      });

      if (response.error) {
        const msg = response.error.message || "Failed to change email";
        toast({ title: msg, variant: "destructive" });
        return;
      }

      const result = response.data;
      if (result?.error) {
        toast({ title: result.error, variant: "destructive" });
        return;
      }

      setSuccess(true);
      toast({ title: "Email updated successfully" });

      // Sign out so they can log in with new email
      setTimeout(async () => {
        await signOut();
        navigate("/login");
      }, 3000);
    } catch {
      toast({ title: "An unexpected error occurred", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen">
        <Navigation variant="solid" />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-6 lg:px-12 max-w-md text-center space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-serif text-3xl text-foreground">Email Updated</h1>
            <p className="text-muted-foreground">
              Your email has been changed successfully. You will be redirected to sign in with your new email address.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation variant="solid" />
      <div className="pt-32 pb-16">
        <div className="container mx-auto px-6 lg:px-12 max-w-md space-y-8">
          <div className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
              <Mail className="h-8 w-8 text-accent" />
            </div>
            <h1 className="font-serif text-3xl text-foreground">Change Email Address</h1>
            <p className="text-muted-foreground text-sm">
              Enter your new email address below. You will need to sign in again after the change.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-email">Current Email</Label>
              <Input
                id="current-email"
                type="email"
                value={user.email || ""}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-email">New Email Address</Label>
              <Input
                id="new-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Enter new email address"
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-email">Confirm New Email Address</Label>
              <Input
                id="confirm-email"
                type="email"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                placeholder="Re-enter new email address"
                autoComplete="off"
              />
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ChangeEmail;
