import jwt from "jsonwebtoken"
import User from "../schema/users.js"

/**
 * Base JWT token verification helper.
 * Extracts the access token from Authorization header ("Bearer <token>"),
 * "x-access-token" header, or request cookies.
 */
export const verifyToken = async (req, res, next) => {
  try {
    let token = null

    // 1. Check Authorization header (Bearer <token>)
    const authHeader = req.headers.authorization || req.headers.Authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]
    }

    // 2. Check x-access-token header
    if (!token && req.headers["x-access-token"]) {
      token = req.headers["x-access-token"]
    }

    // 3. Check cookies if cookie-parser or req.cookies is available
    if (!token && req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Authentication token is missing.",
      })
    }

    const accessSecret = process.env.ACCESS_TOKEN_SECRET || "default_access_secret_zitouna"
    const decoded = jwt.verify(token, accessSecret)

    // Retrieve fresh user info from database if needed or use payload
    const userId = decoded.id || decoded.userId
    const user = await User.findById(userId).select("-password")

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid token. User account no longer exists.",
      })
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "Account suspended. Please contact customer support.",
      })
    }

    // Attach user object to request
    req.user = user
    req.userId = user._id
    req.userRole = user.role

    next()
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        code: "ACCESS_TOKEN_EXPIRED",
        message: "Access token has expired. Automatic renewal required.",
      })
    }
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    })
  }
}

/**
 * Higher-order middleware factory for role-based authorization.
 * @param {Array<string>} allowedRoles List of roles permitted to access the route
 */
export const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. User identity not found.",
      })
    }

    const userRole = req.user.role.toLowerCase()
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase())

    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`,
      })
    }

    next()
  }
}
