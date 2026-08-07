import express from "express"
import crypto from "crypto"
import User from "../schema/users.js"
import bcrypt from "bcrypt"
import {UAParser} from "ua-parser-js"
import path from "path"
import fs from "fs"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import Sessions from "../schema/sessions.js"
import { parsePhoneNumberFromString } from "libphonenumber-js"
import User from "../schema/users.js"
import { sendVerificationEmail } from "../services/emailService.js"

const router = express.Router()

/**
 * Generate a modern professional HTML email template for Banque Zitouna verification
 */
function buildVerificationEmailHtml({ firstname, lastname, code }) {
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
          
          <div style="text-align: center; padding: 24px 16px; background-color: #0f382c; border-radius: 8px 8px 0 0;">
            <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: bold; letter-spacing: 1px;">Banque Zitouna</h2>
          </div>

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

router.post("/register", async (req, res) => {
  try {
    let bodyData = req.body || {}
    if (typeof bodyData === "string") {
      try {
        bodyData = JSON.parse(bodyData)
      } catch (e) {
        return res.status(400).json({ message: "Invalid JSON format in request body" })
      }
    }

    const firstname = bodyData.firstname || bodyData.firstName
    const lastname = bodyData.lastname || bodyData.lastName
    const email = bodyData.email
    const phone = bodyData.phone
    const nationallD = bodyData.nationallD || bodyData.nationalID || bodyData.cin || bodyData.nationalld
    const password = bodyData.password
    const agreeTerms = bodyData.agreeTerms ?? false

    const phoneStr = String(phone || "").trim()
    const nationalIdStr = String(nationallD || "").trim()

    if (!firstname || !lastname || !email || !phoneStr || !nationalIdStr || !password) {
      return res.status(400).json({ message: "Missing required fields" })
    }

    const parsedPhone = parsePhoneNumberFromString(phone)
    if (!parsedPhone || !parsedPhone.isValid()) {
      return res.status(400).json({ message: "Invalid phone" })
    }

    const normalizedPhone = parsedPhone.number

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" })
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ message: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (e.g. Aa/1)" })
    }

    if(!agreeTerms) return res.status(400).json({message: "You cannot proceed with the login process unless you agree to our privacy policies."})

    const existingUser = await User.findOne({
      $or: [{ email }, { nationallD: nationalIdStr }]
    })
    if (existingUser) {
      if (existingUser.isVerified) {
        return res.status(409).json({ message: "This account already exists" })
      } else {
        // Delete stale unverified account attempt so user can re-register and get a new email
        await User.deleteOne({ _id: existingUser._id })
      }
    }

    const hashingPassword = await bcrypt.hash(password, 10)
    // Generate 6-digit verification code (100000 - 999999) matching frontend 6-box input
    const code = crypto.randomInt(100000, 1000000).toString()

    const verifyCodeExpiresAt = new Date(Date.now() + 3 * 60 * 1000)

    const data = await User.create({
      firstname,
      lastname,
      email,
      phone: parsedPhone.number,
      nationallD,
      password: hashedPassword,
      verifyCode: code,
      verifyCodeExpiresAt: new Date(Date.now() + 3 * 60 * 1000),
      isVerified: false,
      nationallD: nationalIdStr,
      password: hashingPassword,
      agreeTerms
    })

    console.log(`[VERIFICATION CODE GENERATED] Email: ${email} | Code: ${code}`)

    try {
      const transporter = getTransporter()

      const mailOptions = {
        from: `"Banque Zitouna" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Banque Zitouna Code: ${code}`,
        text: `Hello ${firstname} ${lastname},\n\nThank you for registering with Banque Zitouna.\nYour verification code is: ${code}\nThis code is valid for 3 minutes only.\n\nBest regards,\nBanque Zitouna Team`,
        html: buildVerificationEmailHtml({ firstname, lastname, code })
      }

      console.log('Sending verification email', { to: email, subject: mailOptions.subject })
      try {
        const info = await transporter.sendMail(mailOptions)
        console.log('Nodemailer email sent:', { messageId: info.messageId, response: info.response })
      } catch (mailErr) {
        console.error("Nodemailer email send failure:", {
          message: mailErr?.message,
          response: mailErr?.response,
          code: mailErr?.code,
          rejected: mailErr?.rejected,
          responseCode: mailErr?.responseCode,
        })
        return res.status(500).json({ message: "Failed to send verification email. Please try again later." })
      }
    } catch (transporterErr) {
      console.error("Nodemailer transporter initialization or verification error:", transporterErr)
      return res.status(500).json({ message: "Failed to initialize email transport. Please check email configuration." })
    }

     // Auto-delete unverified user after 3 minutes if not verified
     setTimeout(async () => {
       try {
         const currentUser = await User.findById(data._id)
         if (currentUser && !currentUser.isVerified) {
           await User.findByIdAndDelete(data._id)
         }
       } catch (err) {
         console.error("Cleanup timer error:", err)
       }
     }, 3 * 60 * 1000)

    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: data._id,
        firstname: data.firstname,
        lastname: data.lastname,
        email: data.email,
        phone: data.phone,
        nationallD: data.nationallD,
        verifyCode: data.verifyCode,
        verifyCodeExpiresAt: data.verifyCodeExpiresAt,
        verifyAttempts: data.verifyAttempts,
        isVerified: data.isVerified,
        agreeTerms: data.agreeTerms
      }
    })
  } catch (error) {
    console.error("register not created:", error)
    return res.status(500).json({ message: "Une erreur s'est produite.", error: error.message })
  }
})

export default router