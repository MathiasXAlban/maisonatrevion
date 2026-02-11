import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 3;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) return true;
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

const emailTemplate = (changeUrl: string) => `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Change Email – Maison Atrévion</title></head>
<body style="margin:0; padding:0; background-color:#f5f5f5; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5; padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background-color:#ffffff; padding:48px 40px; border-collapse:collapse;">
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <div style="font-family: 'Georgia', 'Times New Roman', serif; font-size:24px; letter-spacing:1.5px; color:#111111;">
                Maison Atrévion
              </div>
            </td>
          </tr>
          <tr><td style="padding-bottom:32px;"><hr style="border:none; border-top:1px solid #e5e5e5;" /></td></tr>
          <tr>
            <td style="color:#333333; font-size:15px; line-height:1.6; padding-bottom:32px;">
              We received a request to change the email address associated with your account.
              <br><br>
              If you made this request, please click the button below to proceed with updating your email address.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:40px;">
              <a href="${changeUrl}" style="display:inline-block; padding:14px 32px; border:1px solid #111111; color:#111111; text-decoration:none; font-size:13px; letter-spacing:1px; text-transform:uppercase;">
                Change Email Address
              </a>
            </td>
          </tr>
          <tr>
            <td style="color:#888888; font-size:12px; line-height:1.5;">
              This link will expire in 10 minutes. If you did not request this change, please ignore this email — your account remains secure.
              <br><br>
              Maison Atrévion is a curated discovery platform. We do not participate in transactions or handle payments.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp)) {
    return new Response(JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } });
  }

  try {
    // Verify the user is authenticated
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify the user's JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const { redirectUrl } = await req.json();

    // Validate redirectUrl
    if (!redirectUrl || typeof redirectUrl !== "string" || redirectUrl.length > 2048) {
      return new Response(JSON.stringify({ error: "Invalid redirect URL" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    const ALLOWED_DOMAINS = ["maisonatrevion.com", "lovable.app", "lovableproject.com"];
    try {
      const parsed = new URL(redirectUrl);
      const allowed = ALLOWED_DOMAINS.some(d => parsed.hostname === d || parsed.hostname.endsWith(`.${d}`));
      if (!allowed) throw new Error("Domain not allowed");
    } catch {
      return new Response(JSON.stringify({ error: "Invalid redirect URL" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // Generate verification code and store it
    const code = generateCode();
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { error: insertError } = await adminClient.from("email_verification_codes").insert({
      user_id: user.id,
      email: user.email!,
      code,
      type: "email_change",
    });

    if (insertError) {
      console.error("Error storing verification code:", insertError);
      return new Response(JSON.stringify({ error: "Failed to create verification" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // Build the change URL with the code
    const changeUrl = `${redirectUrl}?code=${encodeURIComponent(code)}`;

    // Send the email
    const emailResponse = await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [user.email!],
      subject: "Change Your Email Address — Maison Atrévion",
      html: emailTemplate(changeUrl),
    });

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
