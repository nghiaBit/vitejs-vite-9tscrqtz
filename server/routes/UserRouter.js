const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/", async (req, res) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location = "",
    description = "",
    occupation = "",
  } = req.body || {};

  if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
    return res.status(400).send("Login name is required");
  }
  if (!password || typeof password !== "string" || !password.trim()) {
    return res.status(400).send("Password is required");
  }
  if (!first_name || typeof first_name !== "string" || !first_name.trim()) {
    return res.status(400).send("First name is required");
  }
  if (!last_name || typeof last_name !== "string" || !last_name.trim()) {
    return res.status(400).send("Last name is required");
  }

  const trimmedLogin = login_name.trim();

  try {
    const existing = await User.findOne({ login_name: trimmedLogin }).lean();
    if (existing) {
      return res.status(400).send("Login name already exists");
    }

    const newUser = new User({
      login_name: trimmedLogin,
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: typeof location === "string" ? location.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      occupation: typeof occupation === "string" ? occupation.trim() : "",
    });

    await newUser.save();

    return res.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      location: newUser.location,
      description: newUser.description,
      occupation: newUser.occupation,
    });
  } catch (err) {
    return res.status(400).send("Error registering user");
  }
});

router.get("/list", requireAuth, async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name").lean();
    const photos = await Photo.find({}, "user_id comments.user_id").lean();

    const result = users.map((u) => {
      const uId = u._id.toString();
      const photo_count = photos.filter(
        (p) => p.user_id && p.user_id.toString() === uId
      ).length;
      let comment_count = 0;
      photos.forEach((p) => {
        if (p.comments) {
          p.comments.forEach((c) => {
            if (c.user_id && c.user_id.toString() === uId) {
              comment_count += 1;
            }
          });
        }
      });
      return {
        _id: u._id,
        first_name: u.first_name,
        last_name: u.last_name,
        photo_count,
        comment_count,
      };
    });

    return res.json(result);
  } catch (err) {
    return res.status(500).send("Error fetching user list");
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid user id");
  }

  try {
    const user = await User.findById(
      id,
      "_id first_name last_name location description occupation"
    ).lean();
    if (!user) {
      return res.status(400).send("User not found");
    }
    return res.json(user);
  } catch (err) {
    return res.status(400).send("Error fetching user");
  }
});

module.exports = router;
