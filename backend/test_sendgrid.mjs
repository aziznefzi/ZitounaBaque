import "dotenv/config"
import { sendVerificationEmail } from "./services/emailService.js"

console.log("Testing Nodemailer with Gmail SMTP...\n")
console.log("EMAIL_USER:", process.env.EMAIL_USER)
console.log("EMAIL_HOST:", process.env.EMAIL_HOST)
console.log("EMAIL_PORT:", process.env.EMAIL_PORT)
console.log("EMAIL_PASS set:", Boolean(process.env.EMAIL_PASS))
console.log()

// Fire and wait (for test purposes only — in production we don't await)
await sendVerificationEmail(process.env.EMAIL_USER, {
  firstname: "Samar",
  lastname: "Test",
  code: "123456"
})

console.log("\nDone. Check your inbox at:", process.env.EMAIL_USER)
