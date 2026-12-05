const Cart = require("../models/cart.model");
const { asyncController } = require("../utils/controller.utils");
const {
  getAddToCartData,
  requireProductId,
  requireQuantity,
  getVariantSelection,
} = require("../utils/cart.utils");
const {
  populateCart,
  findCart,
  findAvailableProduct,
  findCartItem,
  ensureStock,
  selectionForProduct,
} = require("../services/cart.service");

const handleAddToCart = asyncController(async (req, res) => {
  const userId = req.user._id;
  const { productId, quantity, size, color } = getAddToCartData(req.body);
  const product = await findAvailableProduct(productId);
  const selection = selectionForProduct(product, { size, color });
  const variant = ensureStock(product, quantity, selection);
  let cart = await findCart(userId, { required: false });

  if (!cart) {
    cart = new Cart({ user: userId, items: [{ product: productId, quantity, ...selection, sku: variant?.sku || product.sku }] });
  } else {
    const item = cart.items.find(
      (cartItem) => cartItem.product.toString() === productId &&
        (cartItem.size || "") === selection.size &&
        (cartItem.color || "").toLowerCase() === selection.color.toLowerCase()
    );
    const newQuantity = item ? item.quantity + quantity : quantity;

    ensureStock(product, newQuantity, selection);

    if (item) item.quantity = newQuantity;
    else cart.items.push({ product: productId, quantity, ...selection, sku: variant?.sku || product.sku });
  }

  await cart.save();
  await populateCart(cart);

  return res.status(200).json({
    message: "Product added to cart successfully",
    cart,
  });
});

const handleGetMyCart = asyncController(async (req, res) => {
  const cart = await findCart(req.user._id, {
    required: false,
    populate: true,
  });

  return res.status(200).json({
    message: cart ? "Cart fetched successfully" : "Cart is empty",
    cart: cart || { user: req.user._id, items: [] },
  });
});

const handleUpdateCartItemQuantity = asyncController(async (req, res) => {
  const productId = requireProductId(req.params.productId);
  const quantity = requireQuantity(req.body.quantity);
  let selection = getVariantSelection(req.query);
  const [product, cart] = await Promise.all([
    findAvailableProduct(productId),
    findCart(req.user._id),
  ]);

  selection = selectionForProduct(product, selection);

  ensureStock(product, quantity, selection);
  findCartItem(cart, productId, selection).quantity = quantity;

  await cart.save();
  await populateCart(cart);

  return res.status(200).json({
    message: "Cart item quantity updated successfully",
    cart,
  });
});

const handleRemoveCartItem = asyncController(async (req, res) => {
  const productId = requireProductId(req.params.productId);
  let selection = getVariantSelection(req.query);
  const cart = await findCart(req.user._id);
  const product = await findAvailableProduct(productId);
  selection = selectionForProduct(product, selection);

  findCartItem(cart, productId, selection);
  cart.items = cart.items.filter(
    (item) => !(item.product.toString() === productId &&
      (item.size || "") === selection.size && (item.color || "").toLowerCase() === selection.color.toLowerCase())
  );

  await cart.save();
  await populateCart(cart);

  return res.status(200).json({
    message: "Product removed from cart successfully",
    cart,
  });
});

const handleClearCart = asyncController(async (req, res) => {
  const cart = await findCart(req.user._id);
  cart.items = [];
  await cart.save();

  return res.status(200).json({
    message: "Cart cleared successfully",
    cart,
  });
});

module.exports = {
  handleAddToCart,
  handleGetMyCart,
  handleUpdateCartItemQuantity,
  handleRemoveCartItem,
  handleClearCart,
};
