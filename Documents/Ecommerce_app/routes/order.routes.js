const express = require("express");
const router = express.Router();

const {
  handleCreateOrderFromCart,
  handleGetMyOrders,
  handleGetAllOrders,
  handleUpdateOrderStatus,
  handlePayOrder,
  handleCancelOrder,
} = require("../controllers/order.controller");

const {
  protect,
  authorizeRoles,
} = require("../middlewares/auth.middleware");

// Customer routes
router.post("/", protect, handleCreateOrderFromCart);
router.get("/my-orders", protect, handleGetMyOrders);

// Admin routes
router.get("/", protect, authorizeRoles("admin"), handleGetAllOrders);
router.patch("/:id/status", protect, authorizeRoles("admin"), handleUpdateOrderStatus);

router.post("/:id/pay", protect, handlePayOrder);
router.patch("/:id/cancel", protect, handleCancelOrder);

module.exports = router;