import express from "express"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import User from "../schema/users.js"
import { sendVerificationEmail } from "../services/emailService.js"

const router = express.Router()

/**
 * POST /api/signin
 *
 * Authenticates user credentials, generates a 6-digit OTP, and sends
 * it by email in the background (fire-and-forget).
 * An email failure NEVER blocks the response or crashes the server.
 */
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body

    // ── 1. Validate input ─────────────────────────────────────────────────────
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." })
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Invalid input format." })
    }

    // ── 2. Look up user ───────────────────────────────────────────────────────
    const user = await User.findOne({ email })

    // ── 3. Constant-time password comparison (prevents timing attacks) ────────
    let isPasswordCorrect = false
    if (user) {
      isPasswordCorrect = await bcrypt.compare(password, user.password)
    } else {
      // Always run bcrypt even when user not found to equalise response time
      const fakeHash = "$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ012345"
      await bcrypt.compare(password, fakeHash)
    }

    // ── 4. Reject invalid credentials ────────────────────────────────────────
    if (!user || !isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid email or password." })
    }

    // ── 5. Generate OTP and persist ───────────────────────────────────────────
    const code                = crypto.randomInt(100000, 1000000).toString()
    const verifyCodeExpiresAt = new Date(Date.now() + 3 * 60 * 1000) // 3 min

    await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          verifyCode: code,
          verifyCodeExpiresAt,
          verifyAttempts: 0,
        },
      },
      { returnDocument: "after" }
    )

    console.log(`[Signin] OTP generated | Email: ${email} | Code: ${code}`)

    // ── 6. Send email (fire-and-forget — no await, no blocking) ───────────────
    const firstname = user.firstname || user.firstName || "User"
    const lastname  = user.lastname  || ""

    sendVerificationEmail(email, { firstname, lastname, code }).catch(() => {
      // Already handled inside the service; this catch is a safety net
    })

    // ── 7. Respond immediately ────────────────────────────────────────────────
    return res.status(200).json({
      message: "Verification code sent to your email",
      user: {
        id:        user._id,
        firstname: user.firstname || user.firstName,
        lastname:  user.lastname,
        email:     user.email,
        role:      user.role,
      },
    })

  } catch (error) {
    console.error("[Signin] Unexpected error:", error)
    return res.status(500).json({ message: "An unexpected error occurred. Please try again later." })
  }
})

export default router