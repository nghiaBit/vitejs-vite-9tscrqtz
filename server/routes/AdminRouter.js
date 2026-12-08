const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET, revokedTokens, getToken } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { login_name, password } = req.body || {};
  if (typeof login_name !== "string" || !login_name.trim() || typeof password !== "string" || !password) {
    return res.status(400).send("Login name and password are required");
  }
  try {
    const user = await User.findOne({ login_name: login_name.trim() }).lean();
    if (!user || user.password !== password) {
      return res.status(400).send("Invalid login name or password");
    }
    const payload = {
      _id: user._id.toString(),
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });
    const { password: _, ...userData } = user;
    res.json({ ...userData, token });
  } catch (err) {
    res.status(400).send("Error logging in");
  }
});

router.post("/logout", (req, res) => {
  const token = getToken(req);
  if (!token || revokedTokens.has(token)) {
    return res.status(400).send("No user is currently logged in");
  }
  try {
    jwt.verify(token, JWT_SECRET);
    revokedTokens.add(token);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(400).send("No user is currently logged in");
  }
});

module.exports = router;
