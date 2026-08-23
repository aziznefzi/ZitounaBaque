import express from "express"
import UserData from "../../schema/userShema/index.js"
import profileRouter from "./profile.js"
import User from "../../schema/users.js"
import Branch from "../../schema/branches.js"
import { authUser } from "../../auth/authUser.js"

const router = express.Router()

/**
 * GET /api/user/branches
 * Fetches all bank branch agencies from MongoDB (returns [] if empty in database).
 */
router.get("/branches", async (req, res) => {
  try {
    const branches = await Branch.find()
    return res.status(200).json({ success: true, branches: branches || [] })
  } catch (error) {
    console.error("[User API] Error fetching branches:", error)
    return res.status(500).json({ success: false, message: "Error fetching branches" })
  }
})

/**
 * Helper to ensure UserData document exists for a user ID
 */
async function getOrCreateUserData(user) {
  let data = await UserData.findOne({ userId: user._id })
  if (!data) {
    data = await UserData.create({
      userId: user._id,
      accountNumber: `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      balance: 0,
      incomeThisMonth: 0,
      expensesThisMonth: 0,
      activeCards: 0,
      transactions: [],
      appointments: [],
    })
  }
  return data
}

/**
 * GET /api/user/data
 * Fetches user profile details, balance, transactions, and appointments from DB.
 */
router.get("/data", authUser, async (req, res) => {
  try {
    const user = req.user
    const userDataDoc = await getOrCreateUserData(user)

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstname: user.firstname || user.firstName,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        nationallD: user.nationallD,
        role: user.role,
        isVerified: user.isVerified,
      },
      account: {
        accountNumber: userDataDoc.accountNumber,
        balance: userDataDoc.balance || 0,
        incomeThisMonth: userDataDoc.incomeThisMonth || 0,
        expensesThisMonth: userDataDoc.expensesThisMonth || 0,
        activeCards: userDataDoc.activeCards || 0,
        createdAt: userDataDoc.createdAt,
      },
      transactions: userDataDoc.transactions || [],
      appointments: userDataDoc.appointments || [],
    })
  } catch (error) {
    console.error("[User API] Error fetching user data:", error)
    return res.status(500).json({ success: false, message: "Server error fetching user data" })
  }
})

/**
 * GET /api/user/transactions
 * Fetches transaction history for logged-in user.
 */
router.get("/transactions", authUser, async (req, res) => {
  try {
    const userDataDoc = await getOrCreateUserData(req.user)
    return res.status(200).json({
      success: true,
      transactions: userDataDoc.transactions || [],
    })
  } catch (error) {
    console.error("[User API] Error fetching transactions:", error)
    return res.status(500).json({ success: false, message: "Error fetching transactions" })
  }
})

/**
 * POST /api/user/transactions
 * Adds a new transaction to the logged-in user's database record.
 */
router.post("/transactions", authUser, async (req, res) => {
  try {
    const { type, description, category, amount } = req.body
    if (!type || !description || amount === undefined) {
      return res.status(400).json({ success: false, message: "Missing transaction fields" })
    }

    const userDataDoc = await getOrCreateUserData(req.user)
    const newTxn = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      type,
      description,
      category: category || "General",
      amount: Number(amount),
      date: new Date().toISOString().split("T")[0],
    }

    userDataDoc.transactions.unshift(newTxn)
    if (type === "credit") {
      userDataDoc.balance += Number(amount)
      userDataDoc.incomeThisMonth += Number(amount)
    } else {
      userDataDoc.balance -= Number(amount)
      userDataDoc.expensesThisMonth += Number(amount)
    }

    await userDataDoc.save()

    return res.status(201).json({
      success: true,
      message: "Transaction added successfully",
      transaction: newTxn,
      newBalance: userDataDoc.balance,
    })
  } catch (error) {
    console.error("[User API] Error adding transaction:", error)
    return res.status(500).json({ success: false, message: "Error adding transaction" })
  }
})

/**
 * GET /api/user/appointments
 * Fetches user appointments from DB.
 */
router.get("/appointments", authUser, async (req, res) => {
  try {
    const userDataDoc = await getOrCreateUserData(req.user)
    return res.status(200).json({
      success: true,
      appointments: userDataDoc.appointments || [],
    })
  } catch (error) {
    console.error("[User API] Error fetching appointments:", error)
    return res.status(500).json({ success: false, message: "Error fetching appointments" })
  }
})

/**
 * POST /api/user/appointments
 * Books a new appointment for logged-in user.
 */
router.post("/appointments", authUser, async (req, res) => {
  try {
    const { type, branch, date, time } = req.body
    if (!type || !branch || !date) {
      return res.status(400).json({ success: false, message: "Missing appointment details" })
    }

    const userDataDoc = await getOrCreateUserData(req.user)
    const fullName = `${req.user.firstname || req.user.firstName || "Client"} ${req.user.lastname || ""}`.trim()

    const newApt = {
      id: `APT-${Math.floor(2000 + Math.random() * 8000)}`,
      client: fullName,
      type,
      branch,
      date,
      time: time || "10:00",
      status: "pending",
      agent: "Unassigned",
    }

    userDataDoc.appointments.unshift(newApt)
    await userDataDoc.save()

    return res.status(201).json({
      success: true,
      message: "Appointment scheduled successfully",
      appointment: newApt,
    })
  } catch (error) {
    console.error("[User API] Error creating appointment:", error)
    return res.status(500).json({ success: false, message: "Error scheduling appointment" })
  }
})

// Mount profile routes
router.use("/profile", profileRouter)

export default router
