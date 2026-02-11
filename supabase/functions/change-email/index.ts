import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const { code, newEmail } = await req.json();

    // Validate inputs
    if (!code || typeof code !== "string" || code.length > 10) {
      return new Response(JSON.stringify({ error: "Invalid verification code" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    if (!newEmail || typeof newEmail !== "string" || newEmail.length > 255 || !EMAIL_REGEX.test(newEmail)) {
      return new Response(JSON.stringify({ error: "Invalid email address" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Verify the code
    const { data: codeData, error: codeError } = await adminClient
      .from("email_verification_codes")
      .select("*")
      .eq("user_id", user.id)
      .eq("code", code.toUpperCase())
      .eq("type", "email_change")
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (codeError || !codeData) {
      return new Response(JSON.stringify({ error: "Invalid or expired verification code" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // Check if new email is already taken
    const { data: existingUsers } = await adminClient.auth.admin.listUsers();
    const emailTaken = existingUsers?.users?.some(
      (u: any) => u.email?.toLowerCase() === newEmail.toLowerCase() && u.id !== user.id
    );
    if (emailTaken) {
      return new Response(JSON.stringify({ error: "This email address is already in use" }),
        { status: 409, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // Mark code as used
    await adminClient.from("email_verification_codes")
      .update({ used: true })
      .eq("id", codeData.id);

    // Update auth email
    const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(user.id, {
      email: newEmail,
      email_confirm: true,
    });

    if (authUpdateError) {
      console.error("Error updating auth email:", authUpdateError);
      return new Response(JSON.stringify({ error: "Failed to update email" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // Update profile email
    const { error: profileError } = await adminClient.from("profiles")
      .update({ email: newEmail })
      .eq("id", user.id);

    if (profileError) {
      console.error("Error updating profile email:", profileError);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } });
  }
});
