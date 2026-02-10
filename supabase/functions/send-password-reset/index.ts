import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const emailTemplate = (resetUrl: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f5f0eb;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f0eb;padding:60px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background-color:#fffdf9;border:1px solid #e0d9cf;padding:0;">
          <!-- Header with gold accent line -->
          <tr>
            <td style="height:3px;background:linear-gradient(90deg, #b8962e, #d4b856, #b8962e);"></td>
          </tr>
          <!-- Logo -->
          <tr>
            <td align="center" style="padding:48px 40px 16px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size:11px;letter-spacing:5px;color:#b8962e;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif;padding-bottom:8px;" align="center">Est. 2018 &middot; Geneva</td>
                </tr>
                <tr>
                  <td style="font-size:26px;font-weight:400;color:#2c2c2c;letter-spacing:4px;text-transform:uppercase;font-family:Georgia,'Times New Roman',serif;" align="center">Maison Atr&eacute;vion</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Gold divider -->
          <tr>
            <td align="center" style="padding:16px 0 32px;">
              <table cellpadding="0" cellspacing="0"><tr>
                <td style="width:8px;height:1px;background-color:#b8962e;"></td>
                <td style="width:12px;"></td>
                <td style="width:40px;height:1px;background-color:#b8962e;"></td>
                <td style="width:12px;"></td>
                <td style="width:8px;height:1px;background-color:#b8962e;"></td>
              </tr></table>
            </td>
          </tr>
          <!-- Heading -->
          <tr>
            <td align="center" style="padding:0 40px 16px;">
              <h2 style="margin:0;font-size:20px;font-weight:400;color:#2c2c2c;font-family:Georgia,'Times New Roman',serif;">Reset Your Password</h2>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:0 48px 36px;font-size:14px;line-height:1.8;color:#6b6560;text-align:center;font-family:Georgia,'Times New Roman',serif;">
              A request has been made to reset the password associated with your Maison Atr&eacute;vion account. To proceed, please select the button below to establish a new password.
            </td>
          </tr>
          <!-- CTA Button -->
          <tr>
            <td align="center" style="padding:0 40px 40px;">
              <a href="${resetUrl}" style="display:inline-block;padding:16px 48px;background-color:#2c2c2c;color:#f5f0eb;text-decoration:none;font-size:11px;letter-spacing:3px;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif;border:1px solid #2c2c2c;">Reset Password</a>
            </td>
          </tr>
          <!-- Expiry notice -->
          <tr>
            <td style="padding:0 48px 12px;font-size:13px;color:#9e968d;text-align:center;font-family:Georgia,'Times New Roman',serif;">
              For your security, this link will expire in one hour.
            </td>
          </tr>
          <!-- Secondary text -->
          <tr>
            <td style="padding:0 48px 40px;font-size:13px;line-height:1.7;color:#9e968d;text-align:center;font-family:Georgia,'Times New Roman',serif;">
              If the button above does not work, copy and paste the following link into your browser:
              <br><br>
              <span style="font-size:12px;color:#b8962e;word-break:break-all;font-family:Arial,Helvetica,sans-serif;">${resetUrl}</span>
            </td>
          </tr>
          <!-- Footer divider -->
          <tr>
            <td style="padding:0 40px;">
              <div style="height:1px;background-color:#e0d9cf;"></div>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="padding:28px 40px 36px;">
              <p style="margin:0 0 8px;font-size:11px;color:#b0a99f;letter-spacing:1px;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif;">Maison Atr&eacute;vion</p>
              <p style="margin:0;font-size:11px;color:#c4bdb4;line-height:1.6;font-family:Arial,Helvetica,sans-serif;">
                Curation &middot; Privacy &middot; Integrity &middot; Permanence
              </p>
              <p style="margin:16px 0 0;font-size:11px;color:#c4bdb4;font-family:Arial,Helvetica,sans-serif;">
                If you did not request this change, please disregard this message.
              </p>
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
    const { email, redirectTo } = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Missing email" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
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
      console.error("Error generating reset link:", linkError);
      // Don't reveal if user exists or not
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const resetUrl = linkData?.properties?.action_link;
    if (!resetUrl) {
      console.error("No action_link returned");
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const emailResponse = await resend.emails.send({
      from: "Maison Atrévion <noreply@maisonatrevion.com>",
      to: [email],
      subject: "Reset Your Password — Maison Atrévion",
      html: emailTemplate(resetUrl),
    });

    console.log("Password reset email sent:", emailResponse);

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-password-reset:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
