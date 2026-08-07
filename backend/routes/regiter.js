import express from "express"
import nodemailer from "nodemailer"
import crypto from "crypto"
import User from "../schema/users.js"
import bcrypt from "bcrypt"
import { parsePhoneNumberFromString } from "libphonenumber-js"

const router = express.Router()

// ---------------- EMAIL TEMPLATE ----------------
function buildVerificationEmailHtml({ firstname, lastname, code }) {
  return `<h2>Hello ${firstname} ${lastname}</h2>
  <p>Your verification code is:</p>
  <h1>${code}</h1>
  <p>This code is valid for 3 minutes only.</p>`
}

// ---------------- TRANSPORTER ----------------
function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000,
  })
}

// ---------------- SEND EMAIL (ASYNC BACKGROUND) ----------------
function sendVerificationEmail({ firstname, lastname, email, code }) {
  try {
    const transporter = getTransporter()

    const mailOptions = {
      from: `"Banque Zitouna" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Verification Code: ${code}`,
      html: buildVerificationEmailHtml({ firstname, lastname, code }),
    }

    // 🔥 بدون await (مهم)
    transporter.sendMail(mailOptions)
      .then(info => {
        console.log("✅ Email sent:", info.messageId)
      })
      .catch(err => {
        console.error("❌ Email error:", err)
      })

  } catch (err) {
    console.error("Transporter error:", err)
  }
}

// ---------------- REGISTER ----------------
router.post("/register", async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      phone,
      nationallD,
      password,
      agreeTerms
    } = req.body

    if (!firstname || !lastname || !email || !phone || !nationallD || !password) {
      return res.status(400).json({ message: "Missing fields" })
    }

    if (!agreeTerms) {
      return res.status(400).json({ message: "You must accept terms" })
    }

    const parsedPhone = parsePhoneNumberFromString(phone)
    if (!parsedPhone || !parsedPhone.isValid()) {
      return res.status(400).json({ message: "Invalid phone" })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({ message: "Account already exists" })
    }

    if (existingUser && !existingUser.isVerified) {
      await User.deleteOne({ _id: existingUser._id })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const code = crypto.randomInt(100000, 1000000).toString()

    const user = await User.create({
      firstname,
      lastname,
      email,
      phone: parsedPhone.number,
      nationallD,
      password: hashedPassword,
      verifyCode: code,
      verifyCodeExpiresAt: new Date(Date.now() + 3 * 60 * 1000),
      isVerified: false,
      agreeTerms
    })

    console.log("🔐 CODE:", code)

    // ✅ نرجع response مباشرة (بدون انتظار الإيميل)
    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    })

    // 🔥 إرسال الإيميل في الخلفية
    sendVerificationEmail({ firstname, lastname, email, code })

  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

export default router