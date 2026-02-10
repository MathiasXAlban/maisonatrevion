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
<body style="margin:0;padding:0;background-color:#faf9f7;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf9f7;padding:48px 16px;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #e8e5e0;padding:48px 40px;">
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <h1 style="margin:0;font-size:22px;font-weight:400;color:#1a1a1a;letter-spacing:3px;text-transform:uppercase;">Maison Atrévion</h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:8px;">
              <div style="width:40px;height:1px;background-color:#b8962e;"></div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 0;">
              <h2 style="margin:0;font-size:18px;font-weight:400;color:#1a1a1a;">Reset Your Password</h2>
            </td>
          </tr>
          <tr>
            <td style="padding-bottom:32px;font-size:14px;line-height:1.7;color:#555555;text-align:center;">
              We received a request to reset the password for your account. Click the button below to choose a new password.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <a href="${resetUrl}" style="display:inline-block;padding:14px 40px;background-color:#1a1a1a;color:#ffffff;text-decoration:none;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif;">Reset Password</a>
            </td>
          </tr>
          <tr>
            <td style="font-size:12px;color:#999999;text-align:center;line-height:1.6;padding-bottom:16px;">
              This link will expire in 1 hour.
            </td>
          </tr>
          <tr>
            <td style="padding-top:24px;border-top:1px solid #e8e5e0;font-size:12px;color:#999999;text-align:center;line-height:1.6;">
              If you did not request a password reset, you may safely ignore this email.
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
