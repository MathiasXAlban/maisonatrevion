import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const emailTemplate = (listingTitle: string, inquirerName: string, dashboardUrl: string) => `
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
              You have received a new inquiry from <strong>${inquirerName}</strong> regarding your listing:
              <br><br>
              <em style="color:#555555;">${listingTitle}</em>
              <br><br>
              Log in to your dashboard to view the full message and respond.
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
              This is an automated notification. Please do not reply to this email.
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

  try {
    const { sellerId, listingTitle, inquirerName, siteUrl } = await req.json();

    if (!sellerId || !listingTitle || !inquirerName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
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
      console.error("Could not find seller profile:", profileError);
      return new Response(
        JSON.stringify({ error: "Seller not found" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const dashboardUrl = `${siteUrl || "https://maisonatrevion.com"}/dashboard`;

    const emailResponse = await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [profile.email],
      subject: `New Inquiry on Your Listing — Maison Atrévion`,
      html: emailTemplate(listingTitle, inquirerName, dashboardUrl),
    });

    console.log("Inquiry notification email sent:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending inquiry notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
