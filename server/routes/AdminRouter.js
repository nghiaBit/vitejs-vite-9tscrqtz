const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const {
  JWT_SECRET,
  revokedTokens,
  extractBearerToken,
  getAuthUser,
} = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { login_name, password } = req.body || {};

  if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
    return res.status(400).send("Login name is required");
  }
  if (!password || typeof password !== "string") {
    return res.status(400).send("Password is required");
  }

  try {
    const user = await User.findOne({ login_name: login_name.trim() }).lean();
    if (!user || user.password !== password) {
      return res.status(400).send("Invalid login name or password");
    }

    const tokenPayload = {
      _id: user._id.toString(),
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "24h" });

    return res.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      location: user.location || "",
      description: user.description || "",
      occupation: user.occupation || "",
      token,
    });
  } catch (err) {
    return res.status(400).send("Error logging in");
  }
});

router.post("/logout", (req, res) => {
  const authUser = getAuthUser(req);
  if (!authUser) {
    return res.status(400).send("No user is currently logged in");
  }

  const token = extractBearerToken(req);
  if (token) {
    revokedTokens.add(token);
  }

  return res.status(200).json({ message: "Logged out successfully" });
});

module.exports = router;
