import "dotenv/config"
import nodemailer from "nodemailer"

async function testEmail() {
  console.log("Testing email with env variables:")
  console.log("EMAIL_USER:", process.env.EMAIL_USER)
  console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "****" + process.env.EMAIL_PASS.slice(-4) : "UNDEFINED")
  console.log("EMAIL_HOST:", process.env.EMAIL_HOST)
  console.log("EMAIL_PORT:", process.env.EMAIL_PORT)

  const mailPort = Number(process.env.EMAIL_PORT) || 465
  const isSecure = mailPort === 465

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: mailPort,
    secure: isSecure,
    family: 4,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 8000,
  })

  try {
    const info = await transporter.sendMail({
      from: `"Banque Zitouna Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "Test Verification Email",
      text: "This is a test email to verify Nodemailer credentials.",
    })
    console.log("SUCCESS! Email sent successfully:", info.messageId)
  } catch (err) {
    console.error("ERROR SENDING EMAIL:", err)
  }
}

testEmail()
