const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

router.post("/", async (req, res) => {
  const { login_name, password, first_name, last_name, location = "", description = "", occupation = "" } = req.body || {};
  if (![login_name, password, first_name, last_name].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).send("Login name, password, first name and last name are required");
  }
  try {
    const exists = await User.findOne({ login_name: login_name.trim() }).lean();
    if (exists) {
      return res.status(400).send("Login name already exists");
    }
    const user = await User.create({
      login_name: login_name.trim(),
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: String(location).trim(),
      description: String(description).trim(),
      occupation: String(occupation).trim(),
    });
    res.json({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (err) {
    res.status(400).send("Error registering user");
  }
});

router.get("/list", verifyToken, async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name").lean();
    const photos = await Photo.find({}, "user_id comments.user_id").lean();
    const result = users.map((u) => {
      const id = u._id.toString();
      const photo_count = photos.filter((p) => p.user_id?.toString() === id).length;
      const comment_count = photos.reduce(
        (sum, p) => sum + (p.comments || []).filter((c) => c.user_id?.toString() === id).length,
        0
      );
      return { ...u, photo_count, comment_count };
    });
    res.json(result);
  } catch (err) {
    res.status(500).send("Error fetching user list");
  }
});

router.get("/:id", verifyToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).send("Invalid user id");
  }
  try {
    const user = await User.findById(req.params.id, "_id first_name last_name location description occupation").lean();
    if (!user) {
      return res.status(400).send("User not found");
    }
    res.json(user);
  } catch (err) {
    res.status(400).send("Error fetching user");
  }
});

module.exports = router;
