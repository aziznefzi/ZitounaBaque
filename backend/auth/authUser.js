import { verifyToken } from "./authMiddleware.js"

/**
 * User Authorization Middleware (user: user)
 *
 * Permits access to resources for authenticated users.
 * Supported roles for user endpoints: user, admin, manager.
 */
export const authUser = [
  verifyToken,
  (req, res, next) => {
    const userRole = (req.user?.role || "").toLowerCase()
    const allowedRoles = ["user", "admin", "manager"]

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. User role authorization required.",
      })
    }

    next()
  }
]

export default authUser
