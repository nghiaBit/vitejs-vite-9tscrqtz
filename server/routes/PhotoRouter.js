const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();
const imagesDir = path.join(__dirname, "../images");
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, imagesDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || "") || ".jpg";
      cb(null, `U${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
});

router.get("/photosOfUser/:id", verifyToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).send("Invalid user id");
  }
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(400).send("User not found");

    const photos = await Photo.find({ user_id: req.params.id }, "_id user_id comments file_name date_time").lean();
    const users = await User.find({}, "_id first_name last_name").lean();
    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    const result = photos.map((p) => ({
      ...p,
      comments: (p.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user: userMap[c.user_id?.toString()] || { _id: c.user_id, first_name: "Unknown", last_name: "User" },
      })),
    }));
    res.json(result);
  } catch (err) {
    res.status(400).send("Error fetching photos");
  }
});

router.get("/commentsOfUser/:id", verifyToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).send("Invalid user id");
  }
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(400).send("User not found");

    const photos = await Photo.find({ "comments.user_id": req.params.id }, "_id file_name user_id comments").lean();
    const result = photos.flatMap((p) =>
      (p.comments || [])
        .filter((c) => c.user_id?.toString() === req.params.id)
        .map((c) => ({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          photo_id: p._id,
          file_name: p.file_name,
          photo_owner_id: p.user_id,
        }))
    );
    res.json(result);
  } catch (err) {
    res.status(400).send("Error fetching comments");
  }
});

router.post("/commentsOfPhoto/:photo_id", verifyToken, async (req, res) => {
  const { comment } = req.body || {};
  if (typeof comment !== "string" || !comment.trim()) {
    return res.status(400).send("Comment cannot be empty");
  }
  if (!mongoose.Types.ObjectId.isValid(req.params.photo_id)) {
    return res.status(400).send("Invalid photo id");
  }
  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(400).send("Photo not found");

    photo.comments.push({ comment: comment.trim(), date_time: new Date(), user_id: req.user._id });
    await photo.save();
    const saved = photo.comments[photo.comments.length - 1];
    res.json({
      _id: saved._id,
      comment: saved.comment,
      date_time: saved.date_time,
      user: { _id: req.user._id, first_name: req.user.first_name, last_name: req.user.last_name },
    });
  } catch (err) {
    res.status(400).send("Error adding comment");
  }
});

router.post("/photos/new", verifyToken, upload.any(), async (req, res) => {
  const file = req.file || req.files?.[0];
  if (!file) return res.status(400).send("No file uploaded");
  try {
    const photo = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: req.user._id,
      comments: [],
    });
    res.json(photo);
  } catch (err) {
    res.status(400).send("Error uploading photo");
  }
});

module.exports = router;
