const { assertValid, requireObjectId } = require("./validation.utils");

function requireProductId(value) {
  return requireObjectId(value, "product");
}

function requireQuantity(value) {
  const quantity = Number(value);
  assertValid(
    Number.isInteger(quantity) && quantity >= 1,
    "Quantity must be a whole number of at least 1"
  );
  return quantity;
}

function getAddToCartData(body = {}) {
  assertValid(
    body.productId !== undefined && body.quantity !== undefined,
    "Product ID and quantity are required"
  );

  return {
    productId: requireProductId(body.productId),
    quantity: requireQuantity(body.quantity),
    size: normalizeSelection(body.size, true),
    color: normalizeSelection(body.color),
  };
}

function normalizeSelection(value, uppercase = false) {
  const normalized = typeof value === "string" ? value.trim() : "";
  return uppercase ? normalized.toUpperCase() : normalized;
}

function getVariantSelection(source = {}) {
  return { size: normalizeSelection(source.size, true), color: normalizeSelection(source.color) };
}

module.exports = { requireProductId, requireQuantity, getAddToCartData, getVariantSelection };
