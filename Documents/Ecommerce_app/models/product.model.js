const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true, uppercase: true },
    color: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: String,
      trim: true,
    },

    sku: {
      type: String,
      trim: true,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    images: [{ type: String, trim: true }],
    material: { type: String, trim: true, default: "" },
    fit: { type: String, enum: ["", "Slim", "Regular", "Relaxed", "Oversized"], default: "" },
    careInstructions: { type: String, trim: true, default: "" },
    variants: { type: [variantSchema], default: [] },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

productSchema.pre("validate", function syncVariantStock() {
  if (this.variants.length) {
    const combinations = this.variants.map(({ size, color }) => `${size}|${color.toLowerCase()}`);
    if (new Set(combinations).size !== combinations.length) {
      throw new Error("Each size and color combination must be unique");
    }
    this.stock = this.variants.reduce((total, variant) => total + variant.stock, 0);
  }
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
