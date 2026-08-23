import express from "express"
import jwt from "jsonwebtoken"
import crypto from "crypto"
import mongoose from "mongoose"
import Sossionss from "../schema/sessions.js"
import User from "../schema/users.js"

const router = express.Router()

const refreshSecret = process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_zitouna"
const accessSecret = process.env.ACCESS_TOKEN_SECRET || "default_access_secret_zitouna"

// POST /auth/refresh - Refresh Access Token & Rotate Refresh Token
router.post("/refresh", async (req, res) => {
  try {
    let refresh_token = req.cookies?.refresh_token || req.body?.refreshToken || req.headers["x-refresh-token"]

    if (!refresh_token) {
      return res.status(401).json({
        code: "REFRESH_TOKEN_EXPIRED",
        requirePassword: true,
        message: "No refresh token provided."
      })
    }

    let decoded
    try {
      decoded = jwt.verify(refresh_token, refreshSecret)
    } catch (err) {
      res.clearCookie("refresh_token")
      return res.status(401).json({
        code: "REFRESH_TOKEN_EXPIRED",
        requirePassword: true,
        message: "Refresh token is expired or invalid."
      })
    }

    const { userId, sessionId } = decoded

    // Check if session exists in DB
    const session = await Sossionss.findById(sessionId)
    if (!session || session.expiresAt < new Date()) {
      res.clearCookie("refresh_token")
      return res.status(401).json({
        code: "REFRESH_TOKEN_EXPIRED",
        requirePassword: true,
        message: "Session expired or invalid."
      })
    }

    // Verify token hash prevents reuse of older stolen tokens
    const incomingHash = crypto.createHash("sha256").update(refresh_token).digest("hex")
    if (incomingHash !== session.refreshToken) {
      // Security Alert: Potential token reuse or manipulation detected
      // We could optionally invalidate all sessions for this user, but here we just invalidate this one.
      await Sossionss.findByIdAndDelete(sessionId)
      res.clearCookie("refresh_token")
      return res.status(401).json({
        code: "REFRESH_TOKEN_EXPIRED",
        requirePassword: true,
        message: "Invalid refresh token. Security mismatch."
      })
    }

    // Verify user
    const user = await User.findById(userId)
    if (!user) {
      res.clearCookie("refresh_token")
      return res.status(401).json({
        code: "REFRESH_TOKEN_EXPIRED",
        requirePassword: true,
        message: "User not found."
      })
    }

    if (user.status === "suspended") {
      res.clearCookie("refresh_token")
      return res.status(403).json({
        code: "USER_SUSPENDED",
        message: "User account suspended."
      })
    }

    // --- REFRESH TOKEN ROTATION ---
    const newRefreshToken = jwt.sign(
      { userId: user._id, sessionId: session._id },
      refreshSecret,
      { expiresIn: "7d" }
    )

    const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex")
    
    // Update session in DB
    session.refreshToken = newRefreshTokenHash
    session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await session.save()

    // Set new HTTP-Only cookie
    res.cookie("refresh_token", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    // Issue new 15m access token
    const newAccessToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
        sessionId: session._id
      },
      accessSecret,
      { expiresIn: "15m" }
    )

    return res.status(200).json({
      success: true,
      access_token: newAccessToken,
      message: "Token refreshed successfully."
    })

  } catch (err) {
    console.error("[Refresh] Error:", err)
    res.clearCookie("refresh_token")
    return res.status(500).json({
      code: "SERVER_ERROR",
      message: "An error occurred during token refresh."
    })
  }
})

// POST /auth/logout - Clear current session
router.post("/logout", async (req, res) => {
  try {
    let refresh_token = req.cookies?.refresh_token || req.body?.refreshToken || req.headers["x-refresh-token"]
    if (refresh_token) {
      try {
        const decoded = jwt.verify(refresh_token, refreshSecret, { ignoreExpiration: true })
        if (decoded && decoded.sessionId) {
          await Sossionss.findByIdAndDelete(decoded.sessionId)
        }
      } catch (e) {
        // Ignore decode errors on logout
      }
    }
    res.clearCookie("refresh_token")
    return res.status(200).json({ success: true, message: "Logged out successfully" })
  } catch (err) {
    console.error("[Logout] Error:", err)
    return res.status(500).json({ message: "Server error during logout" })
  }
})

export default router
