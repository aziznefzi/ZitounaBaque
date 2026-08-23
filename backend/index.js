import "dotenv/config"
import express from "express"
import cors from "cors"
import bcrypt from "bcryptjs"
import connectDb from "./db.js"
import User from "./schema/users.js"
import register from "./routes/regiter.js"
import signin from "./routes/signin.js"
import verifyAccunt from "./routes/verifyAccunt.js"
import verifyEmail from "./routes/verifyEmail.js"
import getAccunts from "./routes/switchAccunt.js"
import userRoutes from "./routes/user/index.js"
import managerRoutes from "./routes/manager/index.js"
import adminRoutes from "./routes/admin/index.js"
import cookieParser from "cookie-parser"
import refreshTokenRoute from "./routes/refreshToken.js"

const app = express()

const createDefaultManager = async () => {
  try {
    const managerEmail = process.env.MANAGER_EMAIL || "manager@zitounabank.com"
    const existingManager = await User.findOne({
      $or: [
        { email: managerEmail },
        { role: "manager" }
      ]
    })

    if (existingManager) {
      console.log("An active manager accunt already exists")
    } else {
      const defaultPassword = process.env.MANAGER_PASSWORD || "Manager123!"
      const hashedPassword = await bcrypt.hash(defaultPassword, 10)

      await User.create({
        firstname: "Manager",
        lastname: "Zitouna",
        email: managerEmail,
        phone: "+21620000000",
        nationallD: "00000000",
        password: hashedPassword,
        role: "manager",
        isVerified: true,
        agreeTerms: true
      })

      console.log("An active manager accunt has been created")
    }
  } catch (error) {
    console.error("Error creating default manager account:", error)
  }
}

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.ORIGIN_LINK,
  process.env.FRONTEND_URL
].filter(Boolean).map(url => url.replace(/\/+$/, ""))

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.some(allowed => allowed === origin) ||
        origin.endsWith('.netlify.app') ||
        origin.endsWith('.vercel.app') ||
        origin.includes('localhost')
      ) {
        callback(null, true)
      } else {
        callback(null, true)
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "X-Device-Id"]
  })
)

app.use(express.json())
app.use(cookieParser())

// Handle invalid JSON body syntax errors gracefully
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: "Invalid JSON format in request body. Please ensure your JSON payload is correctly formatted." })
  }
  next(err)
})

app.use(express.urlencoded({ extended: true }))

app.get("/", (req, res) => {
  res.status(200).send("Zitouna Backend Server is running successfully!")
})

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Zitouna Backend Server is healthy",
    env: {
      hasMongoUrl:      Boolean(process.env.MONGOOSE_URL),
      hasSendGridKey:   Boolean(process.env.SENDGRID_API_KEY),
      emailFromAddress: process.env.EMAIL_FROM_ADDRESS || "noreply@banquezitouna.com (default)",
      frontendUrl:      process.env.FRONTEND_URL || "not set",
      originLink:       process.env.ORIGIN_LINK  || "not set"
    }
  })
})

app.use("/auth", register)
app.use("/auth", signin)
app.use("/auth", getAccunts)
app.use("/auth", verifyAccunt)
app.use("/auth", refreshTokenRoute)
app.use("/api", verifyEmail)
app.use("/api/user", userRoutes)
app.use("/api/manager", managerRoutes)
app.use("/api/admin", adminRoutes)


const port = process.env.PORT || 3000
connectDb()
  .then(async () => {
    await createDefaultManager()
    app.listen(port, () => {
      console.log(`Server listening on port: ${port}`)
    })
  })
  .catch((error) => {
    console.error("Failed to start server:", error)
    process.exit(1)
  })


