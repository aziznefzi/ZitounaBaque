/**
 * emailService.js
 *
 * Centralized Nodemailer email service for Banque Zitouna.
 *
 * Production-ready features:
 *  - Fire-and-forget: NEVER blocks the caller, NEVER throws
 *  - IPv4 forced: avoids 25-second IPv6 DNS lookup delays
 *  - Tight timeouts: fails fast instead of hanging
 *  - Transporter reuse: one instance per process (no reconnect overhead)
 *  - Full error logging without server crash
 */

import nodemailer from "nodemailer"

// ─── Transporter (singleton) ───────────────────────────────────────────────────
let _transporter = null

function getTransporter() {
  if (_transporter) return _transporter

  const emailUser = process.env.EMAIL_USER
  const emailPass = process.env.EMAIL_PASS
  const mailPort  = Number(process.env.EMAIL_PORT) || 465
  const isSecure  = mailPort === 465

  if (!emailUser || !emailPass) {
    throw new Error(
      `[EmailService] Missing credentials: EMAIL_USER=${emailUser}, EMAIL_PASS=${emailPass ? "SET" : "UNDEFINED"}`
    )
  }

  _transporter = nodemailer.createTransport({
    host:    process.env.EMAIL_HOST || "smtp.gmail.com",
    port:    mailPort,
    secure:  isSecure,
    family:  4,          // Force IPv4 — prevents 25s IPv6 DNS timeout on Windows/some Linux
    auth: {
      user: emailUser,
      pass: emailPass,   // Use a Gmail App Password, NOT your regular Gmail password
    },
    connectionTimeout: 8000,   // 8s — fail fast if Gmail SMTP unreachable
    greetingTimeout:   8000,   // 8s
    socketTimeout:     10000,  // 10s — max time waiting for a response
  })

  return _transporter
}

// ─── HTML Template ────────────────────────────────────────────────────────────
/**
 * Builds the Banque Zitouna branded HTML email body.
 * @param {{ firstname: string, lastname: string, code: string }} params
 * @returns {string}
 */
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

// ─── Public API ───────────────────────────────────────────────────────────────
/**
 * Sends a verification email via Nodemailer (Gmail SMTP).
 *
 * FIRE-AND-FORGET contract:
 *   - Do NOT await this from the caller.
 *   - All errors are caught internally and only logged.
 *   - The HTTP response is NEVER blocked or crashed by this function.
 *
 * @param {string} to - Recipient email address
 * @param {{ firstname: string, lastname: string, code: string }} payload
 * @returns {Promise<void>}
 */
export async function sendVerificationEmail(to, { firstname, lastname, code }) {
  const emailUser = process.env.EMAIL_USER

  const mailOptions = {
    from:    `"Banque Zitouna" <${emailUser}>`,
    to,
    replyTo: emailUser,
    // No code in subject — numeric codes in subjects trigger spam filters
    subject: "Banque Zitouna — Account Verification",
    headers: {
      "X-Priority":    "1",                       // High priority
      "X-Mailer":      "Banque Zitouna Platform",  // Branded mailer ID
      "Precedence":    "bulk",
    },
    text: [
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
    ].join("\n"),
    html: buildVerificationEmailHtml({ firstname, lastname, code }),
  }

  try {
    const transporter = getTransporter()
    const info = await transporter.sendMail(mailOptions)
    console.log(`[EmailService] Email sent to ${to} | MessageId: ${info.messageId}`)
  } catch (err) {
    // Log the most useful diagnostic fields — never rethrow
    console.error("[EmailService] Failed to send email:", {
      to,
      message:      err?.message,
      code:         err?.code,          // e.g. ECONNREFUSED, ETIMEDOUT
      response:     err?.response,      // SMTP server response string
      responseCode: err?.responseCode,  // SMTP response code (e.g. 535)
      rejected:     err?.rejected,      // rejected addresses
    })
    // Intentionally NOT re-throwing — the caller must not be affected
  }
}
