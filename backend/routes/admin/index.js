import express from "express"
import User from "../../schema/users.js"
import UserData from "../../schema/userShema/index.js"
import { authAdmin } from "../../auth/authAdmin.js"

const router = express.Router()

// Apply adminAuth middleware to all admin routes
router.use(authAdmin)

/**
 * GET /api/admin/users
 * READ-ONLY: Admin can view all user account details and activity info.
 * Note: Admin CANNOT add, edit, or delete users (Manager only).
 */
router.get("/users", authAdmin, async (req, res) => {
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
        recentTransactions: dataDoc?.transactions || [],
      }
    })

    return res.status(200).json({
      success: true,
      message: "User accounts retrieved (Read-Only mode for Admin)",
      users: usersWithData,
    })
  } catch (error) {
    console.error("[Admin API] Error fetching users:", error)
    return res.status(500).json({ success: false, message: "Error fetching user accounts" })
  }
})

/**
 * GET /api/admin/users/:id/activities
 * READ-ONLY: View specific user activity & transaction history.
 */
router.get("/users/:id/activities", authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const user = await User.findById(id).select("-password")
    if (!user) {
      return res.status(404).json({ success: false, message: "User account not found" })
    }

    const userDataDoc = await UserData.findOne({ userId: id })
    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: `${user.firstname} ${user.lastname}`,
        email: user.email,
        phone: user.phone,
        cin: user.nationallD,
        role: user.role,
      },
      account: {
        accountNumber: userDataDoc?.accountNumber,
        balance: userDataDoc?.balance,
      },
      transactions: userDataDoc?.transactions || [],
      appointments: userDataDoc?.appointments || [],
    })
  } catch (error) {
    console.error("[Admin API] Error fetching user activity:", error)
    return res.status(500).json({ success: false, message: "Error fetching user activity details" })
  }
})

/**
 * GET /api/admin/appointments
 * Admin views all appointments across all users (Same capability as Manager).
 */
router.get("/appointments", authAdmin, async (req, res) => {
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
    console.error("[Admin API] Error fetching appointments:", error)
    return res.status(500).json({ success: false, message: "Error fetching appointments" })
  }
})

/**
 * PUT /api/admin/appointments/:id
 * Admin accepts, confirms, or assigns agent to an appointment (Same capability as Manager).
 */
router.put("/appointments/:id", authAdmin, async (req, res) => {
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
        return res.status(200).json({ success: true, message: "Appointment updated successfully", appointment: apt })
      }
    }

    return res.status(404).json({ success: false, message: "Appointment not found" })
  } catch (error) {
    console.error("[Admin API] Error updating appointment:", error)
    return res.status(500).json({ success: false, message: "Failed to update appointment" })
  }
})

export default router
