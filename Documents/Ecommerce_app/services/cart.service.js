const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const { HttpError } = require("../utils/controller.utils");

const CART_PRODUCT_FIELDS = "name price stock image images category brand variants material fit";

async function populateCart(cart) {
  return cart.populate("items.product", CART_PRODUCT_FIELDS);
}

async function findCart(userId, { required = true, populate = false } = {}) {
  const cart = await Cart.findOne({ user: userId });

  if (!cart && required) throw new HttpError(404, "Cart not found");
  if (cart && populate) await populateCart(cart);

  return cart;
}

async function findAvailableProduct(productId) {
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new HttpError(404, "Product not found");
  return product;
}

function sameSelection(item, selection = {}) {
  return (item.size || "") === (selection.size || "") &&
    (item.color || "").toLowerCase() === (selection.color || "").toLowerCase();
}

function findCartItem(cart, productId, selection = {}) {
  const item = cart.items.find(
    (cartItem) => cartItem.product.toString() === productId && sameSelection(cartItem, selection)
  );

  if (!item) throw new HttpError(404, "Product not found in cart");
  return item;
}

function findVariant(product, selection = {}) {
  if (!product.variants?.length) return null;
  const variant = product.variants.find(({ size, color }) =>
    size === selection.size && color.toLowerCase() === (selection.color || "").toLowerCase()
  );
  if (!variant) throw new HttpError(400, "Please select an available size and color");
  return variant;
}

function selectionForProduct(product, selection = {}) {
  if (!product.variants?.length) return { size: "", color: "" };
  return selection;
}

function ensureStock(product, quantity, selection = {}) {
  const variant = findVariant(product, selection);
  if ((variant?.stock ?? product.stock) < quantity) {
    throw new HttpError(400, "Not enough stock available");
  }
  return variant;
}

module.exports = {
  populateCart,
  findCart,
  findAvailableProduct,
  findCartItem,
  ensureStock,
  findVariant,
  selectionForProduct,
};
