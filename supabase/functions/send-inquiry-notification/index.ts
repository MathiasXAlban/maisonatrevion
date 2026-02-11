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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_STRING_LENGTH = 500;
const MAX_URL_LENGTH = 2048;

const emailTemplate = (dashboardUrl: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>New Inquiry – Maison Atrévion</title>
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
              You have received a new inquiry regarding one of your listings on Maison Atrévion.
              <br><br>
              To view the inquiry and respond, please log in to your account using the button below.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:40px;">
              <a href="${dashboardUrl}" style="display:inline-block; padding:14px 32px; border:1px solid #111111; color:#111111; text-decoration:none; font-size:13px; letter-spacing:1px; text-transform:uppercase;">
                View Inquiry
              </a>
            </td>
          </tr>
          <tr>
            <td style="color:#888888; font-size:12px; line-height:1.5;">
              This message was sent to notify you of activity related to your listing.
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
    const { sellerId, listingTitle, inquirerName, siteUrl } = body;

    // Validate sellerId as UUID
    if (!sellerId || typeof sellerId !== "string" || !UUID_REGEX.test(sellerId)) {
      return new Response(
        JSON.stringify({ error: "Invalid seller ID" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate string inputs
    if (!listingTitle || typeof listingTitle !== "string" || listingTitle.length > MAX_STRING_LENGTH) {
      return new Response(
        JSON.stringify({ error: "Invalid listing title" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!inquirerName || typeof inquirerName !== "string" || inquirerName.length > MAX_STRING_LENGTH) {
      return new Response(
        JSON.stringify({ error: "Invalid inquirer name" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate siteUrl if provided
    if (siteUrl && (typeof siteUrl !== "string" || siteUrl.length > MAX_URL_LENGTH)) {
      return new Response(
        JSON.stringify({ error: "Invalid site URL" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Look up seller's email from profiles
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("id", sellerId)
      .single();

    if (profileError || !profile?.email) {
      return new Response(
        JSON.stringify({ error: "Seller not found" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const dashboardUrl = `${siteUrl || "https://maisonatrevion.com"}/dashboard`;

    const emailResponse = await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [profile.email],
      subject: "New Inquiry on Your Listing — Maison Atrévion",
      html: emailTemplate(dashboardUrl),
    });

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending inquiry notification:", error);
    return new Response(
      JSON.stringify({ error: "Failed to send notification" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
