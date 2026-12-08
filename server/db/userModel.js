const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String, trim: true },
  last_name: { type: String, trim: true },
  location: { type: String, trim: true, default: "" },
  description: { type: String, trim: true, default: "" },
  occupation: { type: String, trim: true, default: "" },
  login_name: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
});

module.exports = mongoose.models.Users || mongoose.model("Users", userSchema);
