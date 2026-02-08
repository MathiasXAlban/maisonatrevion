import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, CheckCircle2, ArrowRight } from "lucide-react";

type Step = "idle" | "verify_current" | "enter_new_email" | "verify_new" | "done";

const ChangeEmailForm = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("idle");
  const [currentCode, setCurrentCode] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCode, setNewCode] = useState("");
  const [loading, setLoading] = useState(false);

  const callEdgeFunction = async (functionName: string, body: Record<string, string>) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Not authenticated");

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${functionName}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  };

  const handleSendCurrentCode = async () => {
    setLoading(true);
    try {
      await callEdgeFunction("send-email-verification", { type: "current_email" });
      setStep("verify_current");
      toast({ title: "Code sent", description: `Verification code sent to ${user?.email}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCurrentCode = async () => {
    if (currentCode.length !== 6) return;
    setLoading(true);
    try {
      await callEdgeFunction("verify-email-code", { code: currentCode, type: "current_email" });
      setStep("enter_new_email");
      toast({ title: "Identity verified", description: "You can now enter your new email" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSendNewCode = async () => {
    if (!newEmail || !newEmail.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await callEdgeFunction("send-email-verification", { type: "new_email", newEmail });
      setStep("verify_new");
      toast({ title: "Code sent", description: `Verification code sent to ${newEmail}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyNewCode = async () => {
    if (newCode.length !== 6) return;
    setLoading(true);
    try {
      await callEdgeFunction("verify-email-code", { code: newCode, type: "new_email" });
      setStep("done");
      toast({ title: "Email updated!", description: `Your email has been changed to ${newEmail}. You'll be signed out shortly.` });
      // Sign out after a delay since their session token has the old email
      setTimeout(() => signOut(), 3000);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep("idle");
    setCurrentCode("");
    setNewEmail("");
    setNewCode("");
  };

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-foreground mb-1">Change Email</h2>
        <p className="text-sm text-muted-foreground">
          Current email: <span className="text-foreground font-medium">{user?.email}</span>
        </p>
      </div>

      {/* Step 1: Idle - Start the process */}
      {step === "idle" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            To change your email, we'll first send a verification code to your current email to confirm your identity.
          </p>
          <Button onClick={handleSendCurrentCode} disabled={loading} className="gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send verification code
          </Button>
        </div>
      )}

      {/* Step 2: Enter code sent to current email */}
      {step === "verify_current" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to <span className="text-foreground font-medium">{user?.email}</span>
          </p>
          <InputOTP maxLength={6} value={currentCode} onChange={setCurrentCode}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <div className="flex gap-3">
            <Button onClick={handleVerifyCurrentCode} disabled={loading || currentCode.length !== 6} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Verify
            </Button>
            <Button variant="ghost" onClick={handleReset} disabled={loading}>Cancel</Button>
          </div>
          <button
            type="button"
            onClick={handleSendCurrentCode}
            disabled={loading}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Resend code
          </button>
        </div>
      )}

      {/* Step 3: Enter new email */}
      {step === "enter_new_email" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Identity verified
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-email">New email address</Label>
            <Input
              id="new-email"
              type="email"
              placeholder="Enter your new email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSendNewCode} disabled={loading || !newEmail} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Send code to new email
            </Button>
            <Button variant="ghost" onClick={handleReset} disabled={loading}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Step 4: Verify new email code */}
      {step === "verify_new" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Identity verified
          </div>
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to <span className="text-foreground font-medium">{newEmail}</span>
          </p>
          <InputOTP maxLength={6} value={newCode} onChange={setNewCode}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <div className="flex gap-3">
            <Button onClick={handleVerifyNewCode} disabled={loading || newCode.length !== 6} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Confirm email change
            </Button>
            <Button variant="ghost" onClick={handleReset} disabled={loading}>Cancel</Button>
          </div>
          <button
            type="button"
            onClick={handleSendNewCode}
            disabled={loading}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Resend code
          </button>
        </div>
      )}

      {/* Step 5: Done */}
      {step === "done" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Email successfully changed to {newEmail}
          </div>
          <p className="text-sm text-muted-foreground">
            You will be signed out shortly. Please sign in again with your new email.
          </p>
        </div>
      )}
    </div>
  );
};

export default ChangeEmailForm;
