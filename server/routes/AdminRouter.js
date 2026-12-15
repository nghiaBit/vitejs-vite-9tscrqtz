const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET, loggedOutTokens, getToken } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { login_name, password } = req.body;
  if (!login_name || !password) {
    return res.status(400).send("Login name and password are required");
  }
  try {
    const user = await User.findOne({ login_name: login_name.trim() });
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
    res.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
      token: token,
    });
  } catch (err) {
    res.status(400).send("Error logging in");
  }
});

router.post("/logout", (req, res) => {
  const token = getToken(req);
  if (!token || loggedOutTokens.includes(token)) {
    return res.status(400).send("No user is currently logged in");
  }
  try {
    jwt.verify(token, JWT_SECRET); // kiểm tra token hợp lệ 
    loggedOutTokens.push(token);//Đưa token vào danh sách đã đăng xuất
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(400).send("No user is currently logged in");
  }
});

module.exports = router;
