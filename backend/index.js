import "dotenv/config"
import express from "express"
import cors from "cors"
import connectDb from "./db.js"
import register from "./routes/regiter.js"
import signin from "./routes/signin.js"
import verifyAccunt from "./routes/verifyAccunt.js"

const app = express()

const originLink = (process.env.ORIGIN_LINK || "http://localhost:5173").replace(/\/+$/, "")
app.use(
  cors({
    origin: originLink,
    credentials: true,
  })
)
app.use(express.json())

// Handle invalid JSON body syntax errors gracefully
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: "Invalid JSON format in request body. Please ensure your JSON payload is correctly formatted." })
  }
  next(err)
})

app.use(express.urlencoded({ extended: true }))

app.use("/auth", register)
app.use("/auth", signin)
app.use("/auth", verifyAccunt)



const port = process.env.PORT || 3000
connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server listening on port: ${port}`)
    })
  })
  .catch((error) => {
    console.error("Failed to start server:", error)
    process.exit(1)
  })