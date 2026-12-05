const Product = require("../models/product.model");
const { HttpError, asyncController } = require("../utils/controller.utils");
const {
  requireProductId,
  getProductData,
  toProductSummary,
} = require("../utils/product.utils");

const withCreator = (query) =>
  query.populate("createdBy", "name email role").select("-__v");

const handleCreateProduct = asyncController(async (req, res) => {
  const product = await Product.create({
    ...getProductData(req.body),
    createdBy: req.user._id,
  });

  return res.status(201).json({
    message: "Product created successfully",
    product,
  });
});

const handleGetAllProducts = asyncController(async (_req, res) => {
  const products = await withCreator(Product.find({ isActive: true }));
  return res.status(200).json({
    message: "Products fetched successfully",
    count: products.length,
    products,
  });
});

const handleGetAllProductsForAdmin = asyncController(async (_req, res) => {
  const products = await withCreator(Product.find());
  return res.status(200).json({
    message: "All products fetched successfully",
    count: products.length,
    products,
  });
});

const handleGetProductById = asyncController(async (req, res) => {
  const productId = requireProductId(req.params.id);
  const product = await withCreator(
    Product.findOne({ _id: productId, isActive: true })
  );

  if (!product) throw new HttpError(404, "Product not found");

  return res.status(200).json({
    message: "Product fetched successfully",
    product,
  });
});

const handleUpdateProductById = asyncController(async (req, res) => {
  const product = await Product.findById(requireProductId(req.params.id));

  if (!product) throw new HttpError(404, "Product not found");

  const updates = getProductData(req.body, { partial: true });
  if (product.variants.length && "stock" in updates && !("variants" in updates)) {
    throw new HttpError(400, "Update variant stock instead of total stock for a product with variants");
  }

  Object.assign(product, updates);
  await product.save();

  return res.status(200).json({
    message: "Product updated successfully",
    product,
  });
});

const handleSoftDeleteProductById = asyncController(async (req, res) => {
  const product = await Product.findById(requireProductId(req.params.id));

  if (!product) throw new HttpError(404, "Product not found");
  if (!product.isActive) {
    throw new HttpError(400, "Product is already deactivated");
  }

  product.isActive = false;
  await product.save();

  return res.status(200).json({
    message: "Product deactivated successfully",
    product: toProductSummary(product),
  });
});

module.exports = {
  handleCreateProduct,
  handleGetAllProducts,
  handleGetAllProductsForAdmin,
  handleGetProductById,
  handleUpdateProductById,
  handleSoftDeleteProductById,
};
