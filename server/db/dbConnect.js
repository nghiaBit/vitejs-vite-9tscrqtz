const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

async function dbConnect() {
  if (!process.env.DB_URL) {
    throw new Error("DB_URL is missing in .env");
  }
  await mongoose.connect(process.env.DB_URL);
  console.log("Successfully connected to MongoDB Atlas!");
}

module.exports = dbConnect;
