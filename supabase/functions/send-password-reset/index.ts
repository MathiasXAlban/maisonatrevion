import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;
const MAX_URL_LENGTH = 2048;

const emailTemplate = (resetUrl: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Reset Your Password – Maison Atrévion</title>
</head>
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
          <tr>
            <td style="padding-bottom:32px;">
              <hr style="border:none; border-top:1px solid #e5e5e5;" />
            </td>
          </tr>
          <tr>
            <td style="color:#333333; font-size:15px; line-height:1.6; padding-bottom:32px;">
              We received a request to reset the password associated with this email address.
              <br><br>
              You can reset your password by clicking the button below.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:40px;">
              <a href="${resetUrl}" style="display:inline-block; padding:14px 32px; border:1px solid #111111; color:#111111; text-decoration:none; font-size:13px; letter-spacing:1px; text-transform:uppercase;">
                Reset Password
              </a>
            </td>
          </tr>
          <tr>
            <td style="color:#888888; font-size:12px; line-height:1.5;">
              If you did not request a password reset, no action is required.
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
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  try {
    const body = await req.json();
    const { email, redirectTo } = body;

    // Validate email format
    if (!email || typeof email !== "string" || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
      // Always return success to prevent user enumeration
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate redirectTo if provided
    if (redirectTo && (typeof redirectTo !== "string" || redirectTo.length > MAX_URL_LENGTH)) {
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Use admin API to generate a password reset link
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: {
        redirectTo: redirectTo || `${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '')}/reset-password`,
      },
    });

    if (linkError) {
      // Don't reveal if user exists or not
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const resetUrl = linkData?.properties?.action_link;
    if (!resetUrl) {
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [email],
      subject: "Reset Your Password — Maison Atrévion",
      html: emailTemplate(resetUrl),
    });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-password-reset:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
