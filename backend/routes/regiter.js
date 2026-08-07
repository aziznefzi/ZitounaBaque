import express from "express"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { parsePhoneNumberFromString } from "libphonenumber-js"
import User from "../schema/users.js"
import { sendVerificationEmail } from "../services/emailService.js"

const router = express.Router()

/**
 * POST /auth/register
 *
 * Creates a new user, immediately returns 201, then sends a
 * verification email in the background (fire-and-forget).
 * An email failure NEVER blocks the response or crashes the server.
 */
router.post("/register", async (req, res) => {
  try {
    // ── 1. Parse body ─────────────────────────────────────────────────────────
    let bodyData = req.body || {}
    if (typeof bodyData === "string") {
      try {
        bodyData = JSON.parse(bodyData)
      } catch {
        return res.status(400).json({ message: "Invalid JSON format in request body" })
      }
    }

    const firstname  = bodyData.firstname  || bodyData.firstName
    const lastname   = bodyData.lastname   || bodyData.lastName
    const email      = bodyData.email
    const phone      = bodyData.phone
    const nationallD = bodyData.nationallD || bodyData.nationalID || bodyData.cin || bodyData.nationalld
    const password   = bodyData.password
    const agreeTerms = bodyData.agreeTerms ?? false

    const phoneStr      = String(phone     || "").trim()
    const nationalIdStr = String(nationallD || "").trim()

    // ── 2. Validate required fields ───────────────────────────────────────────
    if (!firstname || !lastname || !email || !phoneStr || !nationalIdStr || !password) {
      return res.status(400).json({ message: "Missing required fields" })
    }

    const parsedPhone = parsePhoneNumberFromString(phoneStr)
    if (!parsedPhone || !parsedPhone.isValid()) {
      return res.status(400).json({ message: "Invalid phone number format" })
    }
    const normalizedPhone = parsedPhone.number

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" })
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (e.g. Aa/1)"
      })
    }

    if (!agreeTerms) {
      return res.status(400).json({
        message: "You cannot proceed with the login process unless you agree to our privacy policies."
      })
    }

    // ── 3. Check for existing account ─────────────────────────────────────────
    const existingUser = await User.findOne({
      $or: [{ email }, { nationallD: nationalIdStr }]
    })

    if (existingUser) {
      if (existingUser.isVerified) {
        return res.status(409).json({ message: "This account already exists" })
      }
      // Delete stale unverified account so the user can re-register
      await User.deleteOne({ _id: existingUser._id })
    }

    // ── 4. Hash password & generate OTP ───────────────────────────────────────
    const hashedPassword      = await bcrypt.hash(password, 10)
    const code                = crypto.randomInt(100000, 1000000).toString()
    const verifyCodeExpiresAt = new Date(Date.now() + 3 * 60 * 1000) // 3 min

    // ── 5. Generate JWT email-verification token (10 min) & hash for DB storage
    const emailVerifySecret = process.env.EMAIL_VERIFICATION_SECRET || "zitouna_email_verify_secret_2026"
    const emailVerificationToken = jwt.sign({ email }, emailVerifySecret, { expiresIn: "10m" })

    // Store only the SHA-256 hash — raw token travels only in the email link
    const emailVerificationTokenHash = crypto
      .createHash("sha256")
      .update(emailVerificationToken)
      .digest("hex")

    // ── 6. Persist user ───────────────────────────────────────────────────────
    const newUser = await User.create({
      firstname,
      lastname,
      email,
      phone: normalizedPhone,
      verifyCode: code,
      verifyCodeExpiresAt,
      verifyAttempts: 0,
      isVerified: false,
      nationallD: nationalIdStr,
      password: hashedPassword,
      agreeTerms,
      emailVerificationToken: emailVerificationTokenHash,
    })

    console.log(`[Register] User created | Email: ${email} | OTP: ${code}`)

    // ── 7. Send email (fire-and-forget — no await, no blocking) ───────────────
    sendVerificationEmail(email, { firstname, lastname, code }).catch(() => {
      // Already handled inside the service — this catch is a safety net
    })

    // ── 8. Auto-delete unverified user after 3 minutes ────────────────────────
    setTimeout(async () => {
      try {
        const current = await User.findById(newUser._id)
        if (current && !current.isVerified) {
          await User.findByIdAndDelete(newUser._id)
          console.log(`[Register] Unverified user auto-deleted | Email: ${email}`)
        }
      } catch (cleanupErr) {
        console.error("[Register] Cleanup timer error:", cleanupErr)
      }
    }, 3 * 60 * 1000)

    // ── 9. Respond immediately ────────────────────────────────────────────────
    return res.status(201).json({
      message: "User created successfully",
      user: {
        id:         newUser._id,
        email:      newUser.email,
        isVerified: newUser.isVerified,
      },
    })

  } catch (error) {
    console.error("[Register] Unexpected error:", error)
    return res.status(500).json({ message: "An unexpected error occurred.", error: error.message })
  }
})

export default router