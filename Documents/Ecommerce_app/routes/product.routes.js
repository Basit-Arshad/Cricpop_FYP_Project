const express = require("express");
const router = express.Router();

const {
  handleCreateProduct,
  handleGetAllProducts,
  handleGetAllProductsForAdmin,
  handleGetProductById,
  handleUpdateProductById,
  handleSoftDeleteProductById,
} = require("../controllers/product.controller");
const { protect, authorizeRoles } = require("../middlewares/auth.middleware");

router.post("/", protect, authorizeRoles("admin"), handleCreateProduct);
router.get("/", handleGetAllProducts);
router.get("/admin/all", protect, authorizeRoles("admin"), handleGetAllProductsForAdmin);
router.get("/:id", handleGetProductById);
router.patch("/:id", protect, authorizeRoles("admin"), handleUpdateProductById);
router.delete("/:id", protect, authorizeRoles("admin"), handleSoftDeleteProductById);

module.exports = router;
