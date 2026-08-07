import express from "express"
import fs from "fs";
import path from "path";
import User from "../schema/users.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import nodemailer from "nodemailer";
const router = express.Router()

function buildVerificationEmailHtml({ firstname, lastname, code, hasLogo }) {
  const logoHeader = hasLogo
    ? `<div style="text-align: center; padding: 24px 16px; background-color: #0f382c; border-radius: 8px 8px 0 0;">
        <img src="cid:zitounaLogo" alt="Banque Zitouna" style="max-height: 50px; width: auto; display: inline-block; border: 0;" />
       </div>`
    : `<div style="text-align: center; padding: 20px; background-color: #0f382c; border-radius: 8px 8px 0 0;">
        <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: bold;">Banque Zitouna</h2>
       </div>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f4f7f6; font-family: 'Segoe UI', Arial, sans-serif;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f7f6; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border-radius: 10px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          
          ${logoHeader}

          <tr>
            <td style="padding: 32px 28px; color: #2d3748; line-height: 1.6; font-size: 15px;">
              <p style="margin-top: 0; font-size: 17px; font-weight: 600; color: #0f382c;">
                Hello ${firstname} ${lastname},
              </p>
              
              <p style="color: #4a5568; margin-bottom: 24px;">
                Thank you for registering with <strong>Banque Zitouna</strong>. Please use the verification code below to complete your account setup:
              </p>

              <div style="background-color: #f0f7f4; border: 1px solid #0f382c; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
                <span style="display: block; font-size: 11px; font-weight: 700; color: #0f382c; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 6px;">Security Verification Code</span>
                <span style="font-family: Consolas, monospace; font-size: 34px; font-weight: 800; color: #0f382c; letter-spacing: 6px;">${code}</span>
              </div>

              <p style="font-size: 13px; color: #718096; margin-bottom: 0;">
                This code is valid for <strong>3 minutes only</strong>. If you did not request this, please ignore this email.
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color: #f8fafc; padding: 18px 24px; text-align: center; border-top: 1px solid #edf2f7; font-size: 12px; color: #a0aec0;">
              <p style="margin: 0; font-weight: 600; color: #718096;">Banque Zitouna — Participative & Ethical Banking</p>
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

function getTransporter() {
  const emailUser = process.env.EMAIL_USER
  const emailPass = process.env.EMAIL_PASS
  const mailPort = Number(process.env.EMAIL_PORT) || 465
  const isSecure = mailPort === 465

  if (!emailUser || !emailPass) {
    throw new Error(`Email credentials missing! EMAIL_USER=${emailUser}, EMAIL_PASS=${emailPass ? 'SET' : 'UNDEFINED'}`)
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: mailPort,
    secure: isSecure,
    family: 4, // Force IPv4 to prevent 25s IPv6 DNS lookup delays
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    connectionTimeout: 8000,  // 8 seconds connection timeout
    greetingTimeout: 8000,    // 8 seconds greeting timeout
    socketTimeout: 10000,     // 10 seconds socket timeout
  })
}

router.post("/signin", async (req, res) => {
  try {
    const {email, password} = req.body;

    // 1. Identify input and check missing fields

    if (!email || !password) {
      return res.status(400).json({
        message: "Email/Username and password are required."
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Invalid input format."
      });
    }

    // 2. Check if the user exists
    const user = await User.findOne({email});

    // 3. Compare password using bcrypt
    // To prevent user enumeration attacks via response timing differences,
    // we always perform a bcrypt comparison (even if the user does not exist).
    let isPasswordCorrect = false;
    if (user) {
      isPasswordCorrect = await bcrypt.compare(password, user.password);
    } else {
      // Fake hash to match regular hashing calculation time
      const fakeHash = "$2b$12$N9qo8uLOVGC95xGECvY8fe73OL/9qD7yJ7ZJjV8n7h1gXJ8hJ8eYi";
      await bcrypt.compare(password, fakeHash);
    }

    // 4. Secure, consistent authentication error to prevent user enumeration
    if (!user || !isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

     const code = crypto.randomInt(100000, 1000000).toString()
     const verifyCodeExpiresAt = new Date(Date.now() + 3 * 60 * 1000)
    
    await User.findByIdAndUpdate(
        user._id,
        {
            $set: {
                verifyCode: code,
                verifyCodeExpiresAt,
                verifyAttempts: 0,
            }
        },
        { returnDocument: "after" }
    )

    console.log(`[VERIFICATION CODE GENERATED] Email: ${email} | Code: ${code}`)

    try {
      const transporter = getTransporter()
      const logoPath = path.resolve(process.cwd(), "..", "frontend", "src", "image", "titleDark.png")
      const hasLogo = fs.existsSync(logoPath)
      const firstname = user.firstname || user.firstName || "User"
      const lastname = user.lastname || ""

      const mailOptions = {
        from: `"Banque Zitouna" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Banque Zitouna Code: ${code}`,
        text: `Hello ${firstname} ${lastname},\n\nYour verification code is: ${code}\nThis code is valid for 3 minutes only.\n\nBest regards,\nBanque Zitouna Team`,
        html: buildVerificationEmailHtml({ firstname, lastname, code, hasLogo }),
        attachments: hasLogo
          ? [
              {
                filename: "titleDark.png",
                path: logoPath,
                cid: "zitounaLogo"
              }
            ]
          : []
      }

      // Send email asynchronously in background without blocking HTTP response
      transporter.sendMail(mailOptions)
        .then(info => console.log('Nodemailer background info:', { messageId: info.messageId, response: info.response }))
        .catch(mailErr => console.error("Nodemailer background email send failure:", mailErr?.message || mailErr))
    } catch (transporterErr) {
      console.error("Nodemailer transporter initialization error:", transporterErr?.message || transporterErr)
    }

    return res.status(200).json({
      message: "Verification code sent to your email",
      user: {
        id: user._id,
        lastname: user.lastname,
        firstname: user.firstname || user.firstName,
        email: user.email,
        role: user.role
      },
    });

  } catch (error) {
    console.error("Login route error:", error);
    // Secure generic error response to avoid exposing database or server internals
    return res.status(500).json({
      message: "An unexpected error occurred. Please try again later."
    });
  }
})

export default router;