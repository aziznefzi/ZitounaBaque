import express from "express"
import jwt from "jsonwebtoken"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import Sossionss from "../schema/sessions.js"
import User from "../schema/users.js"
import { sendVerificationEmail } from "../services/emailService.js"

const router = express.Router()

// 1. GET /savedaccunts - Retrieve all accounts (sessions) linked to this device
router.get("/savedaccunts", async (req, res) => {
  try {
    const diviseId = req.headers["x-device-id"]
    if (!diviseId) return res.status(400).json({ message: "divise id  not found!" })
    const data = await Sossionss.find({ deviseID: diviseId })
      .populate("userId", "firstname lastname email role")
    if (!data || data.length === 0) return res.status(400).json({
      message: "There are no accounts like this",
    })
    return res.status(200).json({
      message: "get switch users create seccfuly",
      data
    })
  } catch (err) {
    console.log(err)
    return res.status(405).json({
      message: "There was a problem retrieving the accounts"
    })
  }
})

// 2. POST /savedaccunts - Step 1: verify identity (active session OR password), then send OTP
router.post("/savedaccunts", async (req, res) => {
  try {
    const { sessions: sessionsID, password } = req.body
    const diviceID = req.headers["x-device-id"]

    if (!sessionsID) {
      return res.status(400).json({ code: "INVALID_REQUEST", message: "Session id is required" })
    }
    if (!diviceID) {
      return res.status(400).json({ code: "AUTH_FAILED", message: "Device id is required" })
    }

    // Verify target session exists and belongs to this device
    const targetSession = await Sossionss.findById(sessionsID)
    if (!targetSession) {
      return res.status(401).json({ code: "AUTH_FAILED", message: "Session not found" })
    }
    if (targetSession.deviseID !== diviceID) {
      return res.status(401).json({ code: "AUTH_FAILED", message: "Authentication failed" })
    }
    if (targetSession.expiresAt < new Date()) {
      return res.status(401).json({ code: "AUTH_FAILED", message: "Session expired" })
    }

    const user = await User.findById(targetSession.userId)
    if (!user) {
      return res.status(404).json({ code: "USER_NOT_FOUND", message: "User not found" })
    }

    let isAuthenticated = false

    // Try checking if there is a valid active session refresh token in cookies (Single Sign-On switch)
    const cookieHeader = req.headers.cookie || ""
    const cookies = {}
    cookieHeader.split(";").forEach(cookie => {
      const parts = cookie.split("=")
      if (parts[0]) {
        cookies[parts[0].trim()] = decodeURIComponent(parts.slice(1).join("="))
      }
    })
    const refreshToken = cookies.refresh_token

    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_zitouna")
        const currentSession = await Sossionss.findById(decoded.sessionId)
        if (currentSession && currentSession.expiresAt >= new Date()) {
          isAuthenticated = true
        }
      } catch (err) {
        // Token verification failed, fallback to password check
      }
    }

    // If no active session to switch from, require password verification for target account
    if (!isAuthenticated) {
      if (!password) {
        return res.status(200).json({ code: "PASSWORD_REQUIRED", passwordRequired: true, message: "Password is required to switch to this account" })
      }
      const isPasswordCorrect = await bcrypt.compare(password, user.password)
      if (!isPasswordCorrect) {
        return res.status(401).json({ code: "AUTH_FAILED", message: "Incorrect password" })
      }
      isAuthenticated = true
    }

    // ── Authentication passed → Send OTP verification code (same as signin flow) ──
    const code = crypto.randomInt(100000, 1000000).toString()
    const verifyCodeExpiresAt = new Date(Date.now() + 3 * 60 * 1000) // 3 min

    await User.findByIdAndUpdate(user._id, {
      $set: {
        verifyCode: code,
        verifyCodeExpiresAt,
        verifyAttempts: 0,
      }
    })

    console.log(`[SwitchAccunt] OTP generated | Email: ${user.email} | Code: ${code}`)

    sendVerificationEmail(user.email, {
      firstname: user.firstname,
      lastname: user.lastname,
      code
    }).catch(() => {})

    return res.status(200).json({
      message: "Verification code sent to your email",
      otpRequired: true,
      user: {
        id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        role: user.role,
      },
      sessionId: sessionsID
    })

  } catch (err) {
    console.error("Switch account error:", err)
    return res.status(500).json({ code: "SERVER_ERROR", message: "A problem occurred" })
  }
})

// 3. POST /verifyswitchaccunt - Step 2: Verify OTP and issue access + refresh tokens
router.post("/verifyswitchaccunt", async (req, res) => {
  try {
    const { userId, code, sessionId } = req.body
    const diviceID = req.headers["x-device-id"]

    if (!userId || !code || !sessionId) {
      return res.status(400).json({ message: "userId, code and sessionId are required" })
    }
    if (!diviceID) {
      return res.status(400).json({ code: "AUTH_FAILED", message: "Device id is required" })
    }

    const user = await User.findById(userId)
    if (!user) return res.status(401).json({ message: "User not found" })

    const targetSession = await Sossionss.findById(sessionId)
    if (!targetSession) {
      return res.status(401).json({ code: "AUTH_FAILED", message: "Session not found" })
    }
    if (targetSession.deviseID !== diviceID) {
      return res.status(401).json({ code: "AUTH_FAILED", message: "Authentication failed" })
    }

    // Attempt limit check
    if (user.verifyAttempts >= 5) {
      user.verifyCode = undefined
      user.verifyCodeExpiresAt = undefined
      user.verifyAttempts = 0
      await user.save()
      return res.status(401).json({ message: "Too many failed attempts. Please try switching again." })
    }

    // Expiry check
    if (user.verifyCodeExpiresAt && new Date() > user.verifyCodeExpiresAt) {
      return res.status(401).json({ message: "Verification code has expired. Please try switching again." })
    }

    // Code check
    if (user.verifyCode !== code) {
      user.verifyAttempts = (user.verifyAttempts || 0) + 1
      if (user.verifyAttempts >= 5) {
        user.verifyCode = undefined
        user.verifyCodeExpiresAt = undefined
        user.verifyAttempts = 0
        await user.save()
        return res.status(401).json({ message: "Too many failed attempts. Verification locked. Please try switching again." })
      }
      await user.save()
      const remainingAttempts = 5 - user.verifyAttempts
      return res.status(401).json({ message: `Incorrect code. ${remainingAttempts} attempts remaining.` })
    }

    // ── OTP verified → clear OTP and issue tokens ──
    user.verifyCode = undefined
    user.verifyCodeExpiresAt = undefined
    user.verifyAttempts = 0
    await user.save()

    const refreshSecret = process.env.REFRESH_TOKEN_SECRET || "default_refresh_secret_zitouna"
    const accessSecret = process.env.ACCESS_TOKEN_SECRET || "default_access_secret_zitouna"

    const newRefreshToken = jwt.sign(
      {
        userId: targetSession.userId,
        sessionId: targetSession._id,
      },
      refreshSecret,
      { expiresIn: "7d" }
    )

    const refreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex")
    await Sossionss.findByIdAndUpdate(targetSession._id, {
      refreshToken: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })

    res.cookie("refresh_token", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    const accessToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
        sessionId: targetSession._id
      },
      accessSecret,
      { expiresIn: "15m" }
    )

    console.log(`[SwitchAccunt] OTP verified, tokens issued | Email: ${user.email}`)

    return res.status(200).json({
      message: "Login user successfully",
      accessToken,
      user: {
        id: user._id,
        lastname: user.lastname,
        firstname: user.firstname,
        email: user.email,
        role: user.role
      },
      sessions: {
        device: targetSession.device,
        ipAddress: targetSession.ipAdress,
        expiresAt: targetSession.expiresAt
      }
    })

  } catch (err) {
    console.error("Verify switch account error:", err)
    return res.status(500).json({ code: "SERVER_ERROR", message: "A problem occurred" })
  }
})

// 4. DELETE /logout/users/:id - Delete a saved session (logout a specific account from this device)
router.delete("/logout/users/:id", async (req, res) => {
  try {
    const sessionsID = req.params.id
    const diviceID = req.headers["x-device-id"]

    if (!diviceID) {
      return res.status(400).send({ message: "Device id is required" })
    }

    const sessions = await Sossionss.findById(sessionsID)

    if (!sessions) return res.status(404).send({ message: "This account does not exist" })
    if (sessions.deviseID !== diviceID) return res.status(401).send({ message: "This session does not belong to this device" })

    await Sossionss.deleteOne({ _id: sessionsID })
    res.status(200).send({ message: "Seccessful logout" })
  } catch (err) {
    console.error("Logout deletion error:", err)
    res.status(500).send("A problem occurred")
  }
})

export default router