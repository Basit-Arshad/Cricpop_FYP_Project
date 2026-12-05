const { HttpError } = require("./controller.utils");
const {
  assertValid,
  normalizeText,
  requireObjectId,
} = require("./validation.utils");

const STRING_FIELDS = ["name", "description", "category", "brand", "sku", "image", "material", "fit", "careInstructions"];
const REQUIRED_FIELDS = ["name", "description", "price", "category"];
const ALLOWED_FIELDS = [...STRING_FIELDS, "price", "stock", "images", "variants"];

function requireProductId(value) {
  return requireObjectId(value, "product");
}

function normalizeField(field, value) {
  if (field === "images") {
    return Array.isArray(value) ? value.map(normalizeText).filter(Boolean) : [];
  }
  if (field === "variants") {
    assertValid(Array.isArray(value), "Variants must be an array");
    return value.map((variant) => ({
      size: normalizeText(variant.size).toUpperCase(),
      color: normalizeText(variant.color),
      stock: Number(variant.stock),
      sku: normalizeText(variant.sku),
      image: normalizeText(variant.image),
    }));
  }
  if (STRING_FIELDS.includes(field)) {
    return normalizeText(value);
  }

  if (value === "" || value === null) return Number.NaN;
  return Number(value);
}

function validateProductData(data, required) {
  if (required) {
    const missing = REQUIRED_FIELDS.some(
      (field) => data[field] === undefined || data[field] === ""
    );
    assertValid(
      !missing,
      "Name, description, price and category are required"
    );
  }

  for (const field of ["name", "description", "category"]) {
    if (field in data && !data[field]) {
      throw new HttpError(400, `${field[0].toUpperCase()}${field.slice(1)} is required`);
    }
  }

  if ("price" in data && (!Number.isFinite(data.price) || data.price < 0)) {
    throw new HttpError(400, "Price must be a non-negative number");
  }

  if (
    "stock" in data &&
    (!Number.isInteger(data.stock) || data.stock < 0)
  ) {
    throw new HttpError(400, "Stock must be a non-negative whole number");
  }

  if ("variants" in data) {
    const keys = new Set();
    for (const variant of data.variants) {
      assertValid(variant.size && variant.color, "Every variant requires a size and color");
      assertValid(Number.isInteger(variant.stock) && variant.stock >= 0, "Variant stock must be a non-negative whole number");
      const key = `${variant.size}|${variant.color.toLowerCase()}`;
      assertValid(!keys.has(key), "Each size and color combination must be unique");
      keys.add(key);
    }
    data.stock = data.variants.reduce((total, variant) => total + variant.stock, 0);
  }
}

function getProductData(body, { partial = false } = {}) {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = normalizeField(field, body[field]);
    }
  }

  assertValid(
    !partial || Object.keys(data).length > 0,
    "At least one product field is required"
  );

  validateProductData(data, !partial);
  return data;
}

function toProductSummary(product) {
  return {
    id: product._id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    category: product.category,
    brand: product.brand,
    sku: product.sku,
    variants: product.variants,
    isActive: product.isActive,
  };
}

module.exports = { requireProductId, getProductData, toProductSummary };
