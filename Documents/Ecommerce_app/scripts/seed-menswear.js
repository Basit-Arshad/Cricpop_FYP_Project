require("dotenv").config();

const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const Product = require("../models/product.model");
const User = require("../models/user.model");

const sizes = ["S", "M", "L", "XL", "XXL"];
const products = [
  { sku: "MEN-CAS-001", name: "Weekend Oxford Shirt", category: "Casual", price: 3490, colors: ["Sky Blue", "White"], material: "100% Cotton Oxford", fit: "Regular", description: "A breathable everyday Oxford shirt with a soft washed finish and an easy shape for weekends and daily wear." },
  { sku: "MEN-SMC-001", name: "Refined Twill Shirt", category: "Smart Casual", price: 4290, colors: ["Olive Green", "Stone"], material: "Cotton Twill", fit: "Slim", description: "A structured twill shirt that bridges relaxed and polished dressing for dinners, meetings, and evenings out." },
  { sku: "MEN-BSC-001", name: "Easy-Iron Poplin Shirt", category: "Business Casual", price: 4490, colors: ["Light Blue", "White"], material: "Cotton-Rich Poplin", fit: "Regular", description: "A clean business-casual shirt with an easy-iron finish, comfortable collar, and a dependable workday fit." },
  { sku: "MEN-FRM-001", name: "Signature Dress Shirt", category: "Formal Wear", price: 4990, colors: ["White", "Navy Blue"], material: "Premium Cotton Poplin", fit: "Slim", description: "A crisp formal shirt with a refined collar and smooth finish, designed for suits, events, and important occasions." },
  { sku: "MEN-STR-001", name: "Relaxed Utility Overshirt", category: "Streetwear", price: 3990, colors: ["Charcoal", "Khaki"], material: "Heavy Cotton Canvas", fit: "Oversized", description: "A relaxed utility overshirt with street-ready proportions, practical pockets, and room for effortless layering." },
  { sku: "MEN-ATH-001", name: "Performance Stretch Shirt", category: "Athleisure", price: 3790, colors: ["Black", "Navy Blue"], material: "Moisture-Wicking Stretch Blend", fit: "Regular", description: "A flexible, quick-drying shirt made for active commutes, travel, and comfortable all-day movement." },
  { sku: "MEN-VIN-001", name: "Heritage Stripe Shirt", category: "Vintage / Classic", price: 4590, colors: ["Cream", "Burgundy"], material: "Textured Cotton", fit: "Relaxed", description: "A vintage-inspired striped shirt with a textured hand feel, relaxed silhouette, and timeless everyday character." },
  { sku: "BOY-BAG-001", name: "Cosmic Wash Baggy Tee", category: "Baggy T-Shirts", price: 2990, colors: ["Washed Charcoal", "Faded Black"], material: "240 GSM Heavyweight Cotton", fit: "Oversized", description: "A washed heavyweight tee with dropped shoulders, a roomy streetwear silhouette, and a subtle celestial chest graphic." },
  { sku: "BOY-BAG-002", name: "Essential Baggy Tee", category: "Baggy T-Shirts", price: 2690, colors: ["Bone Cream", "Stone"], material: "220 GSM Combed Cotton", fit: "Oversized", description: "A clean oversized essential with a wide body, dropped shoulders, and soft premium cotton built for everyday rotation." },
  { sku: "BOY-BAG-003", name: "Heavyweight Street Tee", category: "Baggy T-Shirts", price: 3190, colors: ["Dark Olive", "Vintage Charcoal"], material: "260 GSM Cotton Jersey", fit: "Oversized", description: "A structured baggy T-shirt with a dense cotton feel, longer sleeves, and an easy street-inspired drape." },
  { sku: "MEN-POL-001", name: "Heritage Cable Knit Polo", category: "Polo Shirts", price: 4490, colors: ["Ivory", "Navy Blue"], material: "Soft Cotton Cable Knit", fit: "Regular", description: "A refined cable-knit polo with contrast tipping, a structured collar, and a timeless smart-casual finish." },
  { sku: "MEN-POL-002", name: "Open Collar Textured Polo", category: "Polo Shirts", price: 4190, colors: ["Deep Olive", "Stone"], material: "Breathable Textured Cotton Knit", fit: "Relaxed", description: "A breathable textured polo with a clean open collar and relaxed drape for effortless warm-weather dressing." },
  { sku: "MEN-POL-003", name: "Classic Tipped Knit Polo", category: "Polo Shirts", price: 3990, colors: ["Navy Blue", "Cream"], material: "Fine Gauge Cotton Knit", fit: "Regular", description: "A polished short-sleeve knit polo finished with subtle contrast tipping for everyday smart styling." },
  { sku: "GEN-SPT-001", name: "Velocity Air Sports Tee", category: "Sport T-Shirts", price: 2890, colors: ["Electric Cobalt", "Black"], material: "Breathable Micro-Mesh Performance Knit", fit: "Relaxed", description: "A lightweight relaxed sports tee with mapped ventilation and quick-dry comfort for training, games, and everyday movement." },
  { sku: "GEN-SPT-002", name: "Motion Quick-Dry Tee", category: "Sport T-Shirts", price: 2690, colors: ["Graphite", "Deep Navy"], material: "Moisture-Wicking Stretch Jersey", fit: "Regular", description: "A soft technical T-shirt with four-way stretch, moisture control, and a clean shape that works beyond the gym." },
  { sku: "GEN-SPT-003", name: "Court Relaxed Performance Tee", category: "Sport T-Shirts", price: 2990, colors: ["Acid Lime", "Charcoal"], material: "Recycled Performance Jersey", fit: "Oversized", description: "A street-ready performance tee combining an oversized fit with breathable recycled fabric for court-to-campus styling." },
  { sku: "MEN-PCK-001", name: "Core Neutral Oversized 3-Pack", category: "Oversized Tee Packs", price: 6490, colors: ["Black / Grey / Beige", "Black / Olive / Stone"], material: "220 GSM Combed Cotton", fit: "Oversized", description: "Three heavyweight oversized essentials in coordinated neutral colors, with dropped shoulders and an easy everyday drape." },
  { sku: "MEN-PCK-002", name: "Earth Tone Baggy 3-Pack", category: "Oversized Tee Packs", price: 6790, colors: ["Olive / Stone / Charcoal", "Mocha / Cream / Black"], material: "240 GSM Washed Cotton", fit: "Oversized", description: "A three-tee washed cotton rotation in versatile earth tones, built for repeat wear and effortless street styling." },
  { sku: "MEN-PCK-003", name: "Essential Oversized 2-Pack", category: "Oversized Tee Packs", price: 4590, colors: ["Black / Grey", "Cream / Olive"], material: "Premium Cotton Jersey", fit: "Oversized", description: "Two clean oversized T-shirts with a structured neckline, relaxed sleeves, and dependable premium cotton comfort." },
];

function buildVariants(product) {
  return product.colors.flatMap((color) => sizes.map((size, index) => ({
    size,
    color,
    stock: 8 - Math.min(index, 3),
    sku: `${product.sku}-${color.replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase()}-${size}`,
  })));
}

async function seed() {
  await connectDatabase();
  const admin = await User.findOne({ role: "admin", isActive: true }).sort({ createdAt: 1 });
  if (!admin) throw new Error("Create an active admin user before seeding menswear products");

  for (const data of products) {
    const product = await Product.findOne({ sku: data.sku }) || new Product({ sku: data.sku, createdBy: admin._id });
    Object.assign(product, {
      ...data,
      brand: "Kavaro",
      careInstructions: "Machine wash cold with similar colors. Do not bleach. Warm iron if needed.",
      variants: buildVariants(data),
      image: "",
      isActive: true,
    });
    await product.save();
    console.log(`Seeded: ${product.name} (${product.stock} units)`);
  }
}

seed()
  .then(() => console.log("Menswear catalog seeded successfully"))
  .catch((error) => { console.error(`Seed failed: ${error.message}`); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
