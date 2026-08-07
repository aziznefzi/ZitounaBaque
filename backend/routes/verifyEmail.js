import express from "express"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import User from "../schema/users.js"

const router = express.Router()

/**
 * POST /api/verify-email
 *
 * Verifies a user's email address using the JWT token embedded
 * in the verification email (10 min expiry).
 *
 * Body: { token: string }
 *
 * Responses:
 *   200 — Email verified successfully
 *   400 — Missing or malformed token
 *   401 — Token expired or invalid
 *   404 — User not found
 *   409 — Email already verified
 */
router.post("/verify-email", async (req, res) => {
  try {
    const { token } = req.body

    if (!token || typeof token !== "string") {
      return res.status(400).json({ message: "Verification token is required." })
    }

    // ── 1. Verify JWT ─────────────────────────────────────────────────────────
    const emailVerifySecret = process.env.EMAIL_VERIFICATION_SECRET || "zitouna_email_verify_secret_2026"
    let payload

    try {
      payload = jwt.verify(token, emailVerifySecret)
    } catch (jwtErr) {
      if (jwtErr.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Verification link has expired. Please register again." })
      }
      return res.status(401).json({ message: "Invalid verification token." })
    }

    const { email } = payload

    if (!email) {
      return res.status(400).json({ message: "Malformed token payload." })
    }

    // ── 2. Find user ──────────────────────────────────────────────────────────
    const user = await User.findOne({ email })

    if (!user) {
      return res.status(404).json({ message: "User not found." })
    }

    if (user.isVerified) {
      return res.status(409).json({ message: "Email is already verified. Please sign in." })
    }

    // ── 3. Hash the incoming token & compare against stored hash ──────────────
    // The DB stores only SHA-256(token), never the raw JWT.
    // An attacker with DB access cannot derive the original token from the hash.
    const incomingTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex")

    if (user.emailVerificationToken !== incomingTokenHash) {
      return res.status(401).json({ message: "Invalid or already used verification token." })
    }

    // ── 4. Mark user as verified & clear token ────────────────────────────────
    user.isVerified              = true
    user.emailVerificationToken  = undefined
    await user.save()

    console.log(`[VerifyEmail] User verified | Email: ${email}`)

    // ── 5. Respond ────────────────────────────────────────────────────────────
    return res.status(200).json({
      message: "Email verified successfully",
      user: {
        id:         user._id,
        email:      user.email,
        isVerified: user.isVerified,
      },
    })

  } catch (error) {
    console.error("[VerifyEmail] Unexpected error:", error)
    return res.status(500).json({ message: "An unexpected error occurred. Please try again later." })
  }
})

export default router
