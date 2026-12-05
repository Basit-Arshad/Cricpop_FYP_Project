const express = require("express");
const { protect, authorizeRoles } = require("../middlewares/auth.middleware");
const { limitLoginAttempts } = require("../middlewares/loginRateLimit.middleware");
const {
  handleRegisterUser,
  handleGetAllUsers,
  handleGetUserById,
  handleUpdateUserById,
  handleSoftDeleteUserById,
  handleLoginUser,
  handleGetMe,
  handleActivateUserById,
  handleLogoutUser,
} = require("../controllers/auth.controller");
const router = express.Router();
router.post("/register", handleRegisterUser);
router.post("/login", limitLoginAttempts, handleLoginUser);

router.get("/me", protect, handleGetMe);
router.delete("/logout", protect, handleLogoutUser);
router.get("/users", protect, authorizeRoles("admin"), handleGetAllUsers);
router.get("/:id", protect, authorizeRoles("admin"), handleGetUserById);

router.patch("/:id/activate", protect, authorizeRoles("admin"), handleActivateUserById);
router.patch("/:id", protect, handleUpdateUserById);
router.delete("/:id", protect, authorizeRoles("admin"), handleSoftDeleteUserById);
module.exports = router;
