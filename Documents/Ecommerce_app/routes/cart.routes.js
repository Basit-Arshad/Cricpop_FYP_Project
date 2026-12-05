const express = require("express");
const router = express.Router();

const {
  handleAddToCart,
  handleGetMyCart,
  handleUpdateCartItemQuantity,
  handleRemoveCartItem,
  handleClearCart,
} = require("../controllers/cart.controller");

const { protect } = require("../middlewares/auth.middleware");

router.post("/", protect, handleAddToCart);
router.get("/", protect, handleGetMyCart);
router.patch("/:productId", protect, handleUpdateCartItemQuantity);
router.delete("/:productId", protect, handleRemoveCartItem);
router.delete("/", protect, handleClearCart);
module.exports = router;
