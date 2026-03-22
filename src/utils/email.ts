import { Resend } from 'resend';

// Abstracting email provider so we can swap it later if needed.
const resend = new Resend(process.env.EMAIL_PROVIDER_API_KEY || 're_placeholder');

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.EMAIL_PROVIDER_API_KEY) {
    console.log(`[Email Mock] To: ${to} | Subject: ${subject}`);
    return { success: true, mocked: true };
  }

  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'GolfSolidario <noreply@golfsolidario.com>',
      to,
      subject,
      html,
    });
    
    return { success: true, data };
  } catch (error: any) {
    console.error("Email Provider Error:", error);
    return { success: false, error: error.message };
  }
}

export function buildWinnerEmailContent(amount: number, tier: number, verifyLink: string) {
  return `
    <div style="font-family: serif; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #e5e5e5; border-radius: 8px;">
      <h2 style="font-size: 24px; font-weight: bold; margin-bottom: 20px;">Congratulations.</h2>
      <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #4a4a4a;">
        Your recent submission matched ${tier} numbers in the latest GolfSolidario draw.
        You are guaranteed a payout of <strong>₹${amount}</strong>.
      </p>
      <div style="margin-top: 30px; margin-bottom: 30px; padding: 20px; background: #f9fafb; border: 1px dashed #d1d5db; text-align: center;">
        <p style="font-family: sans-serif; font-size: 13px; color: #6b7280; margin-bottom: 15px;">Please verify your round by submitting a snapshot of your scorecard.</p>
        <a href="${verifyLink}" style="display: inline-block; background-color: #047857; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: sans-serif; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Verify Winnings</a>
      </div>
      <p style="font-family: sans-serif; font-size: 12px; color: #9ca3af; margin-top: 40px; text-align: center;">
        &copy; ${new Date().getFullYear()} GolfSolidario Philanthropy. All rights reserved.
      </p>
    </div>
  `;
}
