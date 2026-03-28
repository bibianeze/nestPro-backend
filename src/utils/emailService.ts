import { Resend } from "resend";

const FROM_EMAIL = process.env.FROM_EMAIL || "onboarding@resend.dev";
const APP_NAME = "NestFinder Pro";

// Initialize Resend lazily so dotenv has time to load
const getResend = () => new Resend(process.env.RESEND_API_KEY);

// ── Send Email Verification ─────────────────────────────
export const sendVerificationEmail = async (
  email: string,
  name: string,
  verifyUrl: string
): Promise<void> => {
  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `Verify your ${APP_NAME} account`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1A3C34;">Welcome to ${APP_NAME}, ${name}! 🏠</h2>
        <p>Thanks for signing up. Please verify your email address by clicking the button below:</p>
        <a href="${verifyUrl}"
           style="display: inline-block; background: #1A3C34; color: white;
                  padding: 12px 24px; border-radius: 8px; text-decoration: none;
                  font-weight: bold; margin: 16px 0;">
          Verify Email Address
        </a>
        <p style="color: #666; font-size: 14px;">
          This link expires in 24 hours. If you did not create an account, ignore this email.
        </p>
      </div>
    `,
  });
};

// ── Send Forgot Password Email ──────────────────────────
export const sendForgotPasswordEmail = async (
  email: string,
  name: string,
  resetUrl: string
): Promise<void> => {
  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `Reset your ${APP_NAME} password`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1A3C34;">Reset Your Password 🔐</h2>
        <p>Hi ${name}, we received a request to reset your password.</p>
        <a href="${resetUrl}"
           style="display: inline-block; background: #1A3C34; color: white;
                  padding: 12px 24px; border-radius: 8px; text-decoration: none;
                  font-weight: bold; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #666; font-size: 14px;">
          This link expires in 1 hour. If you did not request a password reset, ignore this email.
        </p>
      </div>
    `,
  });
};

// ── Send Password Changed Email ─────────────────────────
export const sendPasswordChangedEmail = async (
  email: string,
  name: string
): Promise<void> => {
  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `Your ${APP_NAME} password has been changed`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1A3C34;">Password Changed Successfully ✅</h2>
        <p>Hi ${name}, your password has been changed successfully.</p>
        <p style="color: #666; font-size: 14px;">
          If you did not make this change, please contact us immediately.
        </p>
      </div>
    `,
  });
};