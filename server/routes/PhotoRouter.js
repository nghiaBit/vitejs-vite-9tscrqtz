const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const imagesDir = path.join(__dirname, "../images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "") || ".jpg";
    const uniqueName = `U${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.get("/photosOfUser/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid user id");
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(400).send("User not found");
    }

    const photos = await Photo.find(
      { user_id: id },
      "_id user_id comments file_name date_time"
    ).lean();

    const authorIds = [];
    photos.forEach((photo) => {
      if (photo.comments) {
        photo.comments.forEach((c) => {
          if (c.user_id) {
            authorIds.push(c.user_id);
          }
        });
      }
    });

    const authors = await User.find(
      { _id: { $in: authorIds } },
      "_id first_name last_name"
    ).lean();

    const authorMap = {};
    authors.forEach((a) => {
      authorMap[a._id.toString()] = {
        _id: a._id,
        first_name: a.first_name,
        last_name: a.last_name,
      };
    });

    const formattedPhotos = photos.map((photo) => {
      const formattedComments = (photo.comments || []).map((c) => {
        const author = (c.user_id && authorMap[c.user_id.toString()]) || {
          _id: c.user_id,
          first_name: "Unknown",
          last_name: "User",
        };
        return {
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          user: author,
        };
      });

      return {
        _id: photo._id,
        user_id: photo.user_id,
        comments: formattedComments,
        file_name: photo.file_name,
        date_time: photo.date_time,
      };
    });

    return res.json(formattedPhotos);
  } catch (err) {
    return res.status(400).send("Error fetching photos");
  }
});

router.get("/commentsOfUser/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid user id");
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(400).send("User not found");
    }

    const photos = await Photo.find(
      { "comments.user_id": id },
      "_id file_name user_id comments"
    ).lean();

    const userComments = [];
    photos.forEach((photo) => {
      if (photo.comments) {
        photo.comments.forEach((c) => {
          if (c.user_id && c.user_id.toString() === id) {
            userComments.push({
              _id: c._id,
              comment: c.comment,
              date_time: c.date_time,
              photo_id: photo._id,
              file_name: photo.file_name,
              photo_owner_id: photo.user_id,
            });
          }
        });
      }
    });

    return res.json(userComments);
  } catch (err) {
    return res.status(400).send("Error fetching comments");
  }
});

router.post("/commentsOfPhoto/:photo_id", requireAuth, async (req, res) => {
  const { photo_id } = req.params;
  const { comment } = req.body || {};

  if (!comment || typeof comment !== "string" || !comment.trim()) {
    return res.status(400).send("Comment cannot be empty");
  }
  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).send("Invalid photo id");
  }

  const loggedInUser = req.user;

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).send("Photo not found");
    }

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: loggedInUser._id,
    });
    await photo.save();

    const savedComment = photo.comments[photo.comments.length - 1];

    return res.status(200).json({
      _id: savedComment._id,
      comment: savedComment.comment,
      date_time: savedComment.date_time,
      user: {
        _id: loggedInUser._id,
        first_name: loggedInUser.first_name,
        last_name: loggedInUser.last_name,
      },
    });
  } catch (err) {
    return res.status(400).send("Error adding comment");
  }
});

router.post("/photos/new", requireAuth, upload.any(), async (req, res) => {
  const file = req.file || (req.files && req.files[0]);
  if (!file) {
    return res.status(400).send("No file uploaded");
  }

  const loggedInUser = req.user;

  try {
    const newPhoto = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: loggedInUser._id,
      comments: [],
    });

    return res.status(200).json({
      _id: newPhoto._id,
      file_name: newPhoto.file_name,
      date_time: newPhoto.date_time,
      user_id: newPhoto.user_id,
      comments: [],
    });
  } catch (err) {
    return res.status(400).send("Error uploading photo");
  }
});

module.exports = router;
