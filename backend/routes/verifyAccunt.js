import express from "express"
import crypto from "crypto"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import { UAParser } from "ua-parser-js"
import User from "../schema/users.js"
import Sessions from "../schema/sessions.js"

const router = express.Router()

// Helper to generate Session & JWT Tokens after successful OTP verification
async function createSessionAndTokens(user, diviseId, req, res) {
  const parser = new UAParser(req.headers["user-agent"] || "")
  const uaResult = parser.getResult()
  const device = [
    uaResult.browser.name && `${uaResult.browser.name} ${uaResult.browser.version}`.trim(),
    uaResult.os.name && `${uaResult.os.name} ${uaResult.os.version}`.trim(),
    uaResult.device.vendor && uaResult.device.model && `${uaResult.device.vendor} ${uaResult.device.model}`.trim(),
    uaResult.device.type
  ].filter(Boolean).join(" | ") || "Unknown device"

  const sessionId = new mongoose.Types.ObjectId()
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_zitouna"
  const accessSecret = process.env.ACCESS_TOKEN_SECRET || "default_access_secret_zitouna"

  const refresh_token = jwt.sign(
    { userId: user._id, sessionId },
    refreshSecret,
    { expiresIn: "7d" }
  )

  const refresh_token_hash = crypto.createHash("sha256").update(refresh_token).digest("hex")

  const sessions_data = await Sessions.create({
    _id: sessionId,
    userId: user._id,
    refreshToken: refresh_token_hash,
    deviseID: diviseId,
    device,
    ipAdress: req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress || req.ip,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  })

  res.cookie("refresh_token", refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
  })

  const access_token = jwt.sign(
    {
      id: user._id,
      role: user.role,
      sessionId: sessions_data._id
    },
    accessSecret,
    { expiresIn: "15m" }
  )

  return res.status(200).json({
    message: "Verification successful",
    access_token,
    user: {
      id: user._id,
      lastname: user.lastname,
      firstname: user.firstname || user.firstName,
      email: user.email,
      role: user.role
    },
    sessions: {
      ipAdress: sessions_data.ipAdress,
      expiresAt: sessions_data.expiresAt,
      device: sessions_data.device,
    }
  })
}

// 1. Route for Register Verification
router.post("/verifyaccunt", async (req, res) => {
  try {
    const { userId, code, diviseId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" })
    }

    let user = null
    try {
      user = await User.findById(userId)
    } catch (e) {
      return res.status(400).json({ code: "INVALID_ID", message: "Invalid user ID format" })
    }

    if (!user) return res.status(401).json({ code: "USER NOT FOUND", message: "This user does not exist" })

    if (user.isVerified) {
      return res.status(400).json({ message: "Account is already verified. Please log in." })
    }

    if (user.verifyAttempts >= 5) {
      await User.deleteOne({ _id: user._id })
      return res.status(401).json({ message: "Too many failed attempts. Account has been deleted. Please register again." })
    }

    if (user.verifyCodeExpiresAt && new Date() > user.verifyCodeExpiresAt) {
      return res.status(401).json({ message: "Verification code has expired. Please register again to get a new code." })
    }

    if (user.verifyCode !== code) {
      user.verifyAttempts = (user.verifyAttempts || 0) + 1
      if (user.verifyAttempts >= 5) {
        await User.deleteOne({ _id: user._id })
        return res.status(401).json({
          message: "Too many failed attempts. Account has been deleted. Please register again."
        })
      }
      await user.save()
      const remainingAttempts = 5 - user.verifyAttempts
      return res.status(401).json({
        message: `Incorrect verification code. You have ${remainingAttempts} attempts remaining.`
      })
    }

    // Verification successful
    user.isVerified = true
    user.verifyCode = undefined
    user.verifyCodeExpiresAt = undefined
    user.verifyAttempts = 0
    await user.save()

    return await createSessionAndTokens(user, diviseId, req, res)

  } catch(err) {
    console.error("verifyaccunt error:", err)
    return res.status(500).json({ message: err.message })
  }
})

// 2. Route for Signin 2FA Verification
router.post("/verifysignin", async (req, res) => {
  try {
    const { userId, code, diviseId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" })
    }

    let user = null
    try {
      user = await User.findById(userId)
    } catch (e) {
      return res.status(400).json({ code: "INVALID_ID", message: "Invalid user ID format" })
    }

    if (!user) return res.status(401).json({ code: "USER NOT FOUND", message: "This user does not exist" })

    if (user.verifyAttempts >= 5) {
      user.verifyCode = undefined
      user.verifyCodeExpiresAt = undefined
      user.verifyAttempts = 0
      await user.save()
      return res.status(401).json({ message: "Too many failed attempts. Please sign in again to receive a new code." })
    }

    if (user.verifyCodeExpiresAt && new Date() > user.verifyCodeExpiresAt) {
      return res.status(401).json({ message: "Verification code has expired. Please sign in again." })
    }

    if (user.verifyCode !== code) {
      user.verifyAttempts = (user.verifyAttempts || 0) + 1
      if (user.verifyAttempts >= 5) {
        user.verifyCode = undefined
        user.verifyCodeExpiresAt = undefined
        user.verifyAttempts = 0
        await user.save()
        return res.status(401).json({
          message: "Too many failed attempts. Verification session locked. Please sign in again."
        })
      }
      await user.save()
      const remainingAttempts = 5 - user.verifyAttempts
      return res.status(401).json({
        message: `Incorrect verification code. You have ${remainingAttempts} attempts remaining.`
      })
    }

    // Signin Verification successful
    user.verifyCode = undefined
    user.verifyCodeExpiresAt = undefined
    user.verifyAttempts = 0
    await user.save()

    return await createSessionAndTokens(user, diviseId, req, res)

  } catch(err) {
    console.error("verifysignin error:", err)
    return res.status(500).json({ message: err.message })
  }
})

export default router