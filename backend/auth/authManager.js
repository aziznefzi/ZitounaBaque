import { verifyToken } from "./authMiddleware.js"

/**
 * Manager Authorization Middleware (manager: manager - admin - user)
 *
 * Full supervisory authorization. Permits manager role to access manager,
 * admin, and user resources.
 */
export const authManager = [
  verifyToken,
  (req, res, next) => {
    const userRole = (req.user?.role || "").toLowerCase()
    const allowedRoles = ["manager", "admin"]

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Manager supervisory authorization required.",
      })
    }

    next()
  }
]

export default authManager
