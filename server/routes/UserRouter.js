const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

router.post("/", async (req, res) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = req.body;
  if (
    !login_name || !login_name.trim() ||
    !password || !password.trim() ||
    !first_name || !first_name.trim() ||
    !last_name || !last_name.trim()
  ) {
    return res.status(400).send("Login name, password, first name and last name are required");
  }
  try {
    const exists = await User.findOne({ login_name: login_name.trim() });
    if (exists) {
      return res.status(400).send("Login name already exists");
    }
    const user = await User.create({
      login_name: login_name.trim(),
      password: password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location || "",
      description: description || "",
      occupation: occupation || "",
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
    const users = await User.find({}, "_id first_name last_name");
    const photos = await Photo.find({}, "user_id comments.user_id");
    const result = [];

    for (const u of users) {
      const id = u._id.toString();
      let photo_count = 0;
      let comment_count = 0;

      for (const p of photos) {
        if (p.user_id && p.user_id.toString() === id) {
          photo_count++;
        }
        for (const c of p.comments) {
          if (c.user_id && c.user_id.toString() === id) {
            comment_count++;
          }
        }
      }

      result.push({
        _id: u._id,
        first_name: u.first_name,
        last_name: u.last_name,
        photo_count: photo_count,
        comment_count: comment_count,
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).send("Error fetching user list");
  }
});

router.get("/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id,
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return res.status(400).send("User not found");
    }
    res.json(user);
  } catch (err) {
    res.status(400).send("Invalid user id");
  }
});

router.put("/:id", verifyToken, async (req, res) => {
  if (req.params.id !== req.user._id) { // req.user: Payload của JWT đã được verifyToken() xác thực và gán vào req.user
    return res.status(403).send("You can only edit your own profile");
  }
  const { first_name, last_name, location, description, occupation } = req.body;
  if (!first_name || !first_name.trim() || !last_name || !last_name.trim()) {
    return res.status(400).send("First name and last name are required");
  }
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).send("User not found");
    }
    user.first_name = first_name.trim();
    user.last_name = last_name.trim();
    user.location = location || "";
    user.description = description || "";
    user.occupation = occupation || "";
    await user.save();

    res.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (err) {
    res.status(400).send("Error updating profile");
  }
});

module.exports = router;
