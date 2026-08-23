import express from "express"
import bcrypt from "bcryptjs"
import { parsePhoneNumberFromString } from "libphonenumber-js"
import User from "../../schema/users.js"
import { authUser } from "../../auth/authUser.js"

const router = express.Router()

/**
 * PUT /api/user/profile/name
 * Updates user's first and last names.
 * Requires verifying the user's current password.
 */
router.put("/name", authUser, async (req, res) => {
  try {
    const { currentPassword, firstname, lastname } = req.body

    // 1. Fetch user from DB with password included
    const user = await User.findById(req.user._id)
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "User session invalid. Please log in again."
      })
    }

    // 2. Current Password Validation
    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required to update your name."
      })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect current password."
      })
    }

    const updates = {}

    // 3. First Name Validation
    if (firstname !== undefined) {
      const trimmedFirstname = String(firstname).trim()
      if (!trimmedFirstname) {
        return res.status(400).json({
          success: false,
          message: "First name cannot be empty."
        })
      }
      updates.firstname = trimmedFirstname
    }

    // 4. Last Name Validation
    if (lastname !== undefined) {
      const trimmedLastname = String(lastname).trim()
      if (!trimmedLastname) {
        return res.status(400).json({
          success: false,
          message: "Last name cannot be empty."
        })
      }
      updates.lastname = trimmedLastname
    }

    // 5. Check for unchanged input
    if (
      updates.firstname === user.firstname &&
      updates.lastname === user.lastname
    ) {
      return res.status(400).json({
        success: false,
        message: "No changes were made to your first or last name."
      })
    }

    // 6. Update user in Database
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password")

    return res.status(200).json({
      success: true,
      message: "Name updated successfully.",
      user: {
        id: updatedUser._id,
        firstname: updatedUser.firstname,
        lastname: updatedUser.lastname,
        email: updatedUser.email,
        phone: updatedUser.phone,
        nationallD: updatedUser.nationallD,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
      }
    })

  } catch (error) {
    console.error("[Profile API] Error updating name:", error)
    return res.status(500).json({
      success: false,
      message: "Server error updating name."
    })
  }
})

/**
 * PUT /api/user/profile/contact
 * Updates user's email and phone number.
 * Verifies email uniqueness and format.
 * Requires verifying the user's current password.
 */
router.put("/contact", authUser, async (req, res) => {
  try {
    const { currentPassword, email, phone } = req.body

    // 1. Fetch user from DB with password included
    const user = await User.findById(req.user._id)
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "User session invalid. Please log in again."
      })
    }

    // 2. Current Password Validation
    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required to update contact details."
      })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect current password."
      })
    }

    const updates = {}

    // 3. Phone Number Validation
    if (phone !== undefined) {
      const trimmedPhone = String(phone).trim()
      if (!trimmedPhone) {
        return res.status(400).json({
          success: false,
          message: "Phone number cannot be empty."
        })
      }
      const parsedPhone = parsePhoneNumberFromString(trimmedPhone)
      if (!parsedPhone || !parsedPhone.isValid()) {
        return res.status(400).json({
          success: false,
          message: "Invalid phone number format."
        })
      }
      updates.phone = parsedPhone.number
    }

    // 4. Email Validation & Conflict Check
    if (email !== undefined) {
      const trimmedEmail = String(email).trim().toLowerCase()
      if (!trimmedEmail) {
        return res.status(400).json({
          success: false,
          message: "Email address cannot be empty."
        })
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(trimmedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format."
        })
      }

      // Check conflict if email changed
      if (trimmedEmail !== user.email.toLowerCase()) {
        const emailExists = await User.findOne({ email: trimmedEmail })
        if (emailExists) {
          return res.status(400).json({
            success: false,
            message: "This email is already registered to another account."
          })
        }
        updates.email = trimmedEmail
      }
    }

    // 5. Check for unchanged input
    if (
      (!updates.email || updates.email === user.email.toLowerCase()) &&
      (!updates.phone || updates.phone === user.phone)
    ) {
      return res.status(400).json({
        success: false,
        message: "No changes were made to your email or phone number."
      })
    }

    // 6. Update user in Database
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password")

    return res.status(200).json({
      success: true,
      message: "Contact details updated successfully.",
      user: {
        id: updatedUser._id,
        firstname: updatedUser.firstname,
        lastname: updatedUser.lastname,
        email: updatedUser.email,
        phone: updatedUser.phone,
        nationallD: updatedUser.nationallD,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
      }
    })

  } catch (error) {
    console.error("[Profile API] Error updating contact details:", error)
    return res.status(500).json({
      success: false,
      message: "Server error updating contact details."
    })
  }
})

/**
 * PUT /api/user/profile/password
 * Changes the user's password.
 * Checks password strength.
 * Requires verifying the user's current password.
 */
router.put("/password", authUser, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    // 1. Fetch user from DB with password included
    const user = await User.findById(req.user._id)
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "User session invalid. Please log in again."
      })
    }

    // 2. Password Presence Validation
    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required."
      })
    }
    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password is required."
      })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect current password."
      })
    }

    // 3. Check if new password is identical to current password
    const trimmedNewPassword = String(newPassword).trim()
    if (currentPassword === trimmedNewPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password."
      })
    }

    // 4. New Password Strength Validation
    if (trimmedNewPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long."
      })
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    if (!passwordRegex.test(trimmedNewPassword)) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character."
      })
    }

    // 5. Hash New Password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(trimmedNewPassword, salt)

    // 6. Update Database
    await User.findByIdAndUpdate(user._id, { $set: { password: hashedPassword } })

    return res.status(200).json({
      success: true,
      message: "Password updated successfully."
    })

  } catch (error) {
    console.error("[Profile API] Error updating password:", error)
    return res.status(500).json({
      success: false,
      message: "Server error changing password."
    })
  }
})

/**
 * POST /api/user/profile/support
 * Submits a contact support ticket.
 */
router.post("/support", authUser, async (req, res) => {
  try {
    const user = req.user
    const { subject, message } = req.body

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Both subject and message are required."
      })
    }

    const trimmedSubject = String(subject).trim()
    const trimmedMessage = String(message).trim()

    if (!trimmedSubject) {
      return res.status(400).json({
        success: false,
        message: "Subject cannot be empty."
      })
    }

    if (!trimmedMessage) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty."
      })
    }

    // Log the ticket
    console.log(`[Support Ticket Received]`)
    console.log(`User: ${user.firstname} ${user.lastname} (${user.email})`)
    console.log(`Subject: ${trimmedSubject}`)
    console.log(`Message: ${trimmedMessage}`)

    return res.status(200).json({
      success: true,
      message: "Your message has been submitted to support successfully. We will get back to you soon."
    })

  } catch (error) {
    console.error("[Profile API] Error submitting support ticket:", error)
    return res.status(500).json({
      success: false,
      message: "Server error submitting support ticket."
    })
  }
})

export default router
