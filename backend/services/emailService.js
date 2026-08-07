/**
 * emailService.js
 *
 * Centralized email service for Banque Zitouna.
 *
 * DUAL-MODE:
 *   - If SENDGRID_API_KEY is set → uses SendGrid HTTPS API (works on Render/cloud)
 *   - Otherwise → falls back to Nodemailer SMTP (works on localhost)
 *
 * Production-ready:
 *   - Fire-and-forget: NEVER blocks the caller, NEVER throws
 *   - Full error logging without server crash
 */

import nodemailer from "nodemailer"

// ─── Lazy-load SendGrid (only if API key is present) ─────────────────────────
let sgMail = null

async function getSendGrid() {
  if (!sgMail) {
    const sg = await import("@sendgrid/mail")
    sgMail = sg.default
    sgMail.setApiKey(process.env.SENDGRID_API_KEY)
  }
  return sgMail
}

// ─── Nodemailer Transporter (singleton, for local dev) ───────────────────────
let _transporter = null

function getTransporter() {
  if (_transporter) return _transporter

  const emailUser = process.env.EMAIL_USER
  const emailPass = process.env.EMAIL_PASS
  const mailPort  = Number(process.env.EMAIL_PORT) || 465
  const isSecure  = mailPort === 465

  if (!emailUser || !emailPass) {
    throw new Error(
      `[EmailService] Missing SMTP credentials: EMAIL_USER=${emailUser}, EMAIL_PASS=${emailPass ? "SET" : "UNDEFINED"}`
    )
  }

  _transporter = nodemailer.createTransport({
    host:    process.env.EMAIL_HOST || "smtp.gmail.com",
    port:    mailPort,
    secure:  isSecure,
    family:  4,
    auth: { user: emailUser, pass: emailPass },
    connectionTimeout: 8000,
    greetingTimeout:   8000,
    socketTimeout:     10000,
  })

  return _transporter
}

// ─── Detect which provider to use ─────────────────────────────────────────────
const USE_SENDGRID = Boolean(process.env.SENDGRID_API_KEY)

if (USE_SENDGRID) {
  console.log("[EmailService] Mode: SendGrid (HTTPS API)")
} else {
  console.log("[EmailService] Mode: Nodemailer (Gmail SMTP)")
}

// ─── HTML Template ────────────────────────────────────────────────────────────
function buildVerificationEmailHtml({ firstname, lastname, code }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f4f7f6; font-family: 'Segoe UI', Arial, sans-serif;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0"
    style="background-color: #f4f7f6; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0"
          style="max-width: 560px; background-color: #ffffff; border-radius: 10px; overflow: hidden;
                 border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">

          <tr>
            <td style="text-align: center; padding: 24px 16px; background-color: #0f382c;
                       border-radius: 8px 8px 0 0;">
              <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: bold;
                         letter-spacing: 1px;">Banque Zitouna</h2>
            </td>
          </tr>

          <tr>
            <td style="padding: 32px 28px; color: #2d3748; line-height: 1.6; font-size: 15px;">
              <p style="margin-top: 0; font-size: 17px; font-weight: 600; color: #0f382c;">
                Hello ${firstname} ${lastname},
              </p>
              <p style="color: #4a5568; margin-bottom: 24px;">
                Thank you for registering with <strong>Banque Zitouna</strong>. Please use the
                verification code below to complete your account setup:
              </p>

              <div style="background-color: #f0f7f4; border: 1px solid #0f382c; border-radius: 8px;
                          padding: 20px; text-align: center; margin: 24px 0;">
                <span style="display: block; font-size: 11px; font-weight: 700; color: #0f382c;
                             text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 6px;">
                  Security Verification Code
                </span>
                <span style="font-family: Consolas, monospace; font-size: 34px; font-weight: 800;
                             color: #0f382c; letter-spacing: 6px;">
                  ${code}
                </span>
              </div>

              <p style="font-size: 13px; color: #718096; margin-bottom: 0;">
                This code is valid for <strong>3 minutes only</strong>.
                If you did not request this, please ignore this email.
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color: #f8fafc; padding: 18px 24px; text-align: center;
                       border-top: 1px solid #edf2f7; font-size: 12px; color: #a0aec0;">
              <p style="margin: 0; font-weight: 600; color: #718096;">
                Banque Zitouna — Participative &amp; Ethical Banking
              </p>
              <p style="margin: 4px 0 0 0;">© 2026 Banque Zitouna. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ─── Send via SendGrid (HTTPS API — works on Render/cloud) ───────────────────
async function sendViaSendGrid(to, { firstname, lastname, code }) {
  const sg = await getSendGrid()

  const msg = {
    to,
    from: {
      email: process.env.EMAIL_USER,
      name: "Banque Zitouna",
    },
    subject: "Banque Zitouna — Account Verification",
    text: buildPlainText({ firstname, lastname, code }),
    html: buildVerificationEmailHtml({ firstname, lastname, code }),
  }

  const [response] = await sg.send(msg)
  console.log(`[EmailService:SendGrid] Email sent to ${to} | Status: ${response.statusCode}`)
}

// ─── Send via Nodemailer (SMTP — works on localhost) ──────────────────────────
async function sendViaNodemailer(to, { firstname, lastname, code }) {
  const transporter = getTransporter()

  const mailOptions = {
    from:    `"Banque Zitouna" <${process.env.EMAIL_USER}>`,
    to,
    replyTo: process.env.EMAIL_USER,
    subject: "Banque Zitouna — Account Verification",
    text: buildPlainText({ firstname, lastname, code }),
    html: buildVerificationEmailHtml({ firstname, lastname, code }),
  }

  const info = await transporter.sendMail(mailOptions)
  console.log(`[EmailService:Nodemailer] Email sent to ${to} | MessageId: ${info.messageId}`)
}

// ─── Plain text builder ───────────────────────────────────────────────────────
function buildPlainText({ firstname, lastname, code }) {
  return [
    `Hello ${firstname} ${lastname},`,
    "",
    "Thank you for registering with Banque Zitouna.",
    `Your verification code is: ${code}`,
    "This code is valid for 3 minutes only.",
    "",
    "If you did not request this code, please ignore this email.",
    "",
    "Best regards,",
    "Banque Zitouna Team",
  ].join("\n")
}

// ─── Public API (fire-and-forget) ─────────────────────────────────────────────
/**
 * Sends a verification email.
 * Automatically picks SendGrid (cloud) or Nodemailer (local) based on env.
 *
 * FIRE-AND-FORGET:
 *   - Do NOT await this from the caller
 *   - Errors are caught internally and only logged
 *   - The server NEVER crashes from this function
 */
export async function sendVerificationEmail(to, { firstname, lastname, code }) {
  try {
    if (USE_SENDGRID) {
      await sendViaSendGrid(to, { firstname, lastname, code })
    } else {
      await sendViaNodemailer(to, { firstname, lastname, code })
    }
  } catch (err) {
    const provider = USE_SENDGRID ? "SendGrid" : "Nodemailer"
    const detail = err?.response?.body?.errors?.[0]?.message || err?.message || "Unknown error"
    console.error(`[EmailService:${provider}] Failed to send to ${to} | Error: ${detail}`)
    // Intentionally NOT re-throwing — the caller must not be affected
  }
}
