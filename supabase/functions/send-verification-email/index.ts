import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 5; // max 5 requests per minute per IP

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

const EMAIL_REGEX = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const MAX_EMAIL_LENGTH = 255;
const MAX_URL_LENGTH = 2048;

// Allowed domains for confirmation URLs to prevent phishing
const ALLOWED_DOMAINS = ["maisonatrevion.com", "supabase.co", "lovable.app"];

const emailTemplate = (confirmationUrl: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Verify Your Account – Maison Atrévion</title>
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
              Thank you for creating an account with Maison Atrévion.
              <br><br>
              To complete your registration, please verify your email address by clicking the button below.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:40px;">
              <a href="${confirmationUrl}" style="display:inline-block; padding:14px 32px; border:1px solid #111111; color:#111111; text-decoration:none; font-size:13px; letter-spacing:1px; text-transform:uppercase;">
                Verify Account
              </a>
            </td>
          </tr>
          <tr>
            <td style="color:#888888; font-size:12px; line-height:1.5;">
              If you did not request this account, no action is required.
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

  // Rate limit by IP
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  try {
    const body = await req.json();
    const { email, confirmationUrl } = body;

    // Validate email
    if (!email || typeof email !== "string" || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email address" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate confirmationUrl
    if (!confirmationUrl || typeof confirmationUrl !== "string" || confirmationUrl.length > MAX_URL_LENGTH) {
      return new Response(
        JSON.stringify({ error: "Invalid confirmation URL" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate URL format and domain
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(confirmationUrl);
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid confirmation URL format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check domain whitelist to prevent phishing redirects
    const isAllowedDomain = ALLOWED_DOMAINS.some(domain => parsedUrl.hostname === domain || parsedUrl.hostname.endsWith(`.${domain}`));
    if (!isAllowedDomain) {
      return new Response(
        JSON.stringify({ error: "Confirmation URL domain not allowed" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const emailResponse = await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [email],
      subject: "Verify Your Email — Maison Atrévion",
      html: emailTemplate(confirmationUrl),
    });

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending verification email:", error);
    return new Response(
      JSON.stringify({ error: "Failed to send email" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
