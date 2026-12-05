const mongoose = require("mongoose");

async function connectDatabase() {
  const databaseUrl =
    process.env.MONGODB_URL || "mongodb://localhost:27017/kavaro_store";

  await mongoose.connect(databaseUrl);
  console.log("MongoDB connected");
}

module.exports = { connectDatabase };
