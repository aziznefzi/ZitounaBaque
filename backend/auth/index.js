import { verifyToken, authorize } from "./authMiddleware.js"
import authUser from "./authUser.js"
import authAdmin from "./authAdmin.js"
import authManager from "./authManager.js"

export {
  verifyToken,
  authorize,
  authUser,
  authAdmin,
  authManager,
}

export default {
  verifyToken,
  authorize,
  authUser,
  authAdmin,
  authManager,
}
