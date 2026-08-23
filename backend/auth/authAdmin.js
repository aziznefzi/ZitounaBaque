import { verifyToken } from "./authMiddleware.js"

/**
 * Admin Authorization Middleware (admin: admin - user)
 *
 * Permits access to admin resources for users with role "admin" or "manager".
 */
export const authAdmin = [
  verifyToken,
  (req, res, next) => {
    const userRole = (req.user?.role || "").toLowerCase()
    const allowedRoles = ["admin", "manager"]

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Administrative privileges required.",
      })
    }

    next()
  }
]

export default authAdmin
