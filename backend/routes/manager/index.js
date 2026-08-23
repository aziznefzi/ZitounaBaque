import express from "express"
import bcrypt from "bcryptjs"
import User from "../../schema/users.js"
import UserData from "../../schema/userShema/index.js"
import Branch from "../../schema/branches.js"
import { authManager } from "../../auth/authManager.js"

const router = express.Router()

// Apply managerAuth middleware to all manager routes
router.use(authManager)

async function getOrCreateBranches() {
  const branches = await Branch.find()
  return branches || []
}

/**
 * GET /api/manager/users
 */
router.get("/users", authManager, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 })
    const userDatas = await UserData.find()

    const usersWithData = users.map(u => {
      const dataDoc = userDatas.find(d => String(d.userId) === String(u._id))
      return {
        id: u._id,
        name: `${u.firstname || u.firstName || ""} ${u.lastname || ""}`.trim(),
        firstname: u.firstname || u.firstName,
        lastname: u.lastname,
        email: u.email,
        phone: u.phone,
        cin: u.nationallD,
        role: u.role,
        isVerified: u.isVerified,
        account: dataDoc?.accountNumber || `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
        balance: dataDoc?.balance ?? 10000.00,
        status: u.isVerified ? (u.status || "active") : "pending",
        joined: u.createdAt ? new Date(u.createdAt).toISOString().split("T")[0] : "2024-01-01",
      }
    })

    return res.status(200).json({ success: true, users: usersWithData })
  } catch (error) {
    console.error("[Manager API] Error fetching users:", error)
    return res.status(500).json({ success: false, message: "Error fetching user accounts" })
  }
})

/**
 * POST /api/manager/users
 */
router.post("/users", authManager, async (req, res) => {
  try {
    const { firstname, lastname, email, phone, cin, password, role, balance } = req.body

    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({ success: false, message: "Firstname, lastname, email, and password are required." })
    }

    const assignedRole = (role === "admin" || role === "user") ? role : "user"

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ success: false, message: "User with this email already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = await User.create({
      firstname,
      lastname,
      email,
      phone: phone || "+216 20 000 000",
      nationallD: cin || "00000000",
      password: hashedPassword,
      role: assignedRole,
      isVerified: true,
      agreeTerms: true,
    })

    const initialBalance = Number(balance) || 1000.00
    const newUserData = await UserData.create({
      userId: newUser._id,
      accountNumber: `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      balance: initialBalance,
      incomeThisMonth: initialBalance,
      expensesThisMonth: 0,
      activeCards: 1,
      transactions: [],
      appointments: [],
    })

    return res.status(201).json({
      success: true,
      message: `Account created successfully with role '${assignedRole}'`,
      user: {
        id: newUser._id,
        name: `${newUser.firstname} ${newUser.lastname}`,
        email: newUser.email,
        role: newUser.role,
        account: newUserData.accountNumber,
        balance: newUserData.balance,
        status: "active",
      },
    })
  } catch (error) {
    console.error("[Manager API] Error creating user:", error)
    return res.status(500).json({ success: false, message: "Failed to create user account" })
  }
})

/**
 * PUT /api/manager/users/:id
 */
router.put("/users/:id", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const { firstname, lastname, email, phone, cin, role, balance, status, password, account } = req.body

    const user = await User.findById(id)
    if (!user) {
      return res.status(404).json({ success: false, message: "User account not found" })
    }

    if (firstname) user.firstname = firstname
    if (lastname) user.lastname = lastname
    if (email) user.email = email
    if (phone) user.phone = phone
    if (cin) user.nationallD = cin
    if (role && (role === "admin" || role === "user" || role === "manager")) user.role = role
    if (status) {
      user.status = status
      user.isVerified = status !== "suspended"
    }
    if (password && password.trim().length > 0) {
      user.password = await bcrypt.hash(password, 10)
    }

    await user.save()

    const userDataUpdates = {}
    if (balance !== undefined && balance !== null && balance !== "") {
      userDataUpdates.balance = Number(balance)
    }
    if (account) {
      userDataUpdates.accountNumber = account
    }

    if (Object.keys(userDataUpdates).length > 0) {
      await UserData.findOneAndUpdate(
        { userId: user._id },
        userDataUpdates,
        { upsert: true, new: true }
      )
    }

    const userDataDoc = await UserData.findOne({ userId: user._id })

    const updatedUser = {
      id: user._id,
      name: `${user.firstname || ""} ${user.lastname || ""}`.trim(),
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      cin: user.nationallD,
      role: user.role,
      isVerified: user.isVerified,
      account: userDataDoc?.accountNumber || `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      balance: userDataDoc?.balance ?? 10000.00,
      status: user.status || (user.isVerified ? "active" : "pending"),
      joined: user.createdAt ? new Date(user.createdAt).toISOString().split("T")[0] : "2024-01-01",
    }

    return res.status(200).json({
      success: true,
      message: "User account updated successfully",
      user: updatedUser,
    })
  } catch (error) {
    console.error("[Manager API] Error updating user:", error)
    return res.status(500).json({ success: false, message: "Failed to update user account" })
  }
})

/**
 * PATCH /api/manager/users/:id/status
 */
router.patch("/users/:id/status", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const user = await User.findById(id)
    if (!user) {
      return res.status(404).json({ success: false, message: "User account not found" })
    }

    user.status = status
    user.isVerified = status !== "suspended"
    await user.save()

    return res.status(200).json({
      success: true,
      message: `Account status set to '${status}'`,
      status: user.status,
    })
  } catch (error) {
    console.error("[Manager API] Error updating status:", error)
    return res.status(500).json({ success: false, message: "Failed to update account status" })
  }
})

/**
 * DELETE /api/manager/users/:id
 */
router.delete("/users/:id", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const user = await User.findByIdAndDelete(id)
    if (!user) {
      return res.status(404).json({ success: false, message: "User account not found" })
    }
    await UserData.deleteOne({ userId: id })
    return res.status(200).json({ success: true, message: "User account deleted successfully" })
  } catch (error) {
    console.error("[Manager API] Error deleting user:", error)
    return res.status(500).json({ success: false, message: "Failed to delete user account" })
  }
})

/**
 * Branch Agency Routes for Manager
 */
router.get("/branches", authManager, async (req, res) => {
  try {
    const branches = await getOrCreateBranches()
    return res.status(200).json({ success: true, branches })
  } catch (error) {
    console.error("[Manager API] Error fetching branches:", error)
    return res.status(500).json({ success: false, message: "Error fetching branch agencies" })
  }
})

router.post("/branches", authManager, async (req, res) => {
  try {
    const { name, manager, phone, address, city, lat, lng, hours, agents, appointments, status } = req.body
    if (!name || !manager) {
      return res.status(400).json({ success: false, message: "Branch name and manager name are required" })
    }

    const created = await Branch.create({
      name,
      manager,
      phone: phone || "+216 71 000 000",
      address: address || "Av. Habib Bourguiba",
      city: city || name,
      lat: Number(lat) || 36.8002,
      lng: Number(lng) || 10.1865,
      hours: hours || "08:00 - 16:30",
      agents: Number(agents) || 5,
      appointments: Number(appointments) || 20,
      status: status || "operational",
    })

    return res.status(201).json({ success: true, message: "Branch agency created successfully", branch: created })
  } catch (error) {
    console.error("[Manager API] Error creating branch:", error)
    return res.status(500).json({ success: false, message: "Failed to create branch agency" })
  }
})

router.patch("/branches/:id/status", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const branch = await Branch.findById(id)
    if (!branch) {
      return res.status(404).json({ success: false, message: "Branch agency not found" })
    }

    branch.status = status
    await branch.save()

    return res.status(200).json({ success: true, message: "Branch status updated", branch })
  } catch (error) {
    console.error("[Manager API] Error updating branch status:", error)
    return res.status(500).json({ success: false, message: "Failed to update branch status" })
  }
})

router.delete("/branches/:id", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const branch = await Branch.findByIdAndDelete(id)
    if (!branch) {
      return res.status(404).json({ success: false, message: "Branch agency not found" })
    }
    return res.status(200).json({ success: true, message: "Branch agency deleted successfully" })
  } catch (error) {
    console.error("[Manager API] Error deleting branch:", error)
    return res.status(500).json({ success: false, message: "Failed to delete branch agency" })
  }
})

/**
 * Appointment Routes for Manager
 */
router.get("/appointments", authManager, async (req, res) => {
  try {
    const userDatas = await UserData.find()
    let allAppointments = []
    userDatas.forEach(ud => {
      if (ud.appointments && ud.appointments.length > 0) {
        allAppointments.push(...ud.appointments)
      }
    })
    return res.status(200).json({ success: true, appointments: allAppointments })
  } catch (error) {
    console.error("[Manager API] Error fetching appointments:", error)
    return res.status(500).json({ success: false, message: "Error fetching appointments" })
  }
})

router.put("/appointments/:id", authManager, async (req, res) => {
  try {
    const { id } = req.params
    const { status, agent } = req.body
    const userDatas = await UserData.find({ "appointments.id": id })
    if (userDatas.length === 0) {
      return res.status(404).json({ success: false, message: "Appointment not found" })
    }

    for (const doc of userDatas) {
      const apt = doc.appointments.find(a => a.id === id)
      if (apt) {
        if (status) apt.status = status
        if (agent) apt.agent = agent
        await doc.save()
        return res.status(200).json({ success: true, message: "Appointment updated", appointment: apt })
      }
    }
    return res.status(404).json({ success: false, message: "Appointment not found" })
  } catch (error) {
    console.error("[Manager API] Error updating appointment:", error)
    return res.status(500).json({ success: false, message: "Failed to update appointment" })
  }
})

export default router
