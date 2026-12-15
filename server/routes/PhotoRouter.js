const express = require("express");
const path = require("path");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();
const imagesDir = path.join(__dirname, "../images");
// __dirname ở đây là thư mục server/routes
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, "U" + Date.now() + ext);
  },
});
const upload = multer({ storage: storage });

router.get("/photosOfUser/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(400).send("User not found");

    const photos = await Photo.find({ user_id: req.params.id });
    const users = await User.find({}, "_id first_name last_name");
    const userMap = {};
    for (const u of users) {//lưu thông tin từng người dùng vào userMap
      userMap[u._id.toString()] = {
        _id: u._id,
        first_name: u.first_name,
        last_name: u.last_name,
      };
    }

    const result = [];
    for (const p of photos) {
      const comments = [];
      for (const c of p.comments) {
        const author = userMap[c.user_id.toString()] || {
          _id: c.user_id,
          first_name: "Unknown",
          last_name: "User",
        };
        comments.push({
          _id: c._id, // id của comment
          comment: c.comment,
          date_time: c.date_time,
          user: author,//id của user - đăng comment, firstname, lastname
        });
      }
      result.push({
        _id: p._id, // id của ảnh
        user_id: p.user_id, // user_id của người đăng ảnh
        file_name: p.file_name, // tên file
        date_time: p.date_time, // thời gian đăng ảnh
        comments: comments, // danh sách các comment của ảnh
      });
    }

    res.json(result);
  } catch (err) {
    res.status(400).send("Error fetching photos");
  }
});

router.get("/commentsOfUser/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(400).send("User not found");

    const photos = await Photo.find({ "comments.user_id": req.params.id });
    const result = [];
    for (const p of photos) {
      for (const c of p.comments) {
        if (c.user_id.toString() === req.params.id) {
          result.push({
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            photo_id: p._id,
            file_name: p.file_name,
            photo_owner_id: p.user_id,
          });
        }
      }
    }

    res.json(result);
  } catch (err) {
    res.status(400).send("Error fetching comments");
  }
});

router.post("/commentsOfPhoto/:photo_id", verifyToken, async (req, res) => {
  const { comment } = req.body;
  if (!comment || !comment.trim()) {
    return res.status(400).send("Comment cannot be empty");
  }
  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(400).send("Photo not found");

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.user._id,
    });
    await photo.save();

    const saved = photo.comments[photo.comments.length - 1]; // document của bình luận vừa thêm
    res.json({
      _id: saved._id,
      comment: saved.comment,
      date_time: saved.date_time,
      user: {
        _id: req.user._id,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
      },
    });
  } catch (err) {
    res.status(400).send("Error adding comment");
  }
});

router.post("/photos/new", verifyToken, upload.single("uploadedphoto"), async (req, res) => {
  // upload.single("uploadedphoto") là middleware của Multer dùng để nhận một file từ trường uploadedphoto trong request tải ảnh lên.
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }
  try {
    const photo = await Photo.create({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.user._id,
      comments: [],
    });
    res.json(photo);
  } catch (err) {
    res.status(400).send("Error uploading photo");
  }
});

router.put("/commentsOfPhoto/:comment_id", verifyToken, async (req, res) => {
  const { comment } = req.body;
  if (!comment || !comment.trim()) {
    return res.status(400).send("Comment cannot be empty");
  }
  try {
    const photo = await Photo.findOne({ "comments._id": req.params.comment_id });
    if (!photo) return res.status(404).send("Comment not found");

    const c = photo.comments.id(req.params.comment_id);
    if (c.user_id.toString() !== req.user._id) {
      return res.status(403).send("You can only edit your own comment");
    }

    c.comment = comment.trim();
    await photo.save();
    res.json({
      _id: c._id,
      comment: c.comment,
      date_time: c.date_time,
    });
  } catch (err) {
    res.status(400).send("Error updating comment");
  }
});

router.delete("/commentsOfPhoto/:comment_id", verifyToken, async (req, res) => {
  try {
    const photo = await Photo.findOne({ "comments._id": req.params.comment_id });
    if (!photo) return res.status(404).send("Comment not found");

    const c = photo.comments.id(req.params.comment_id);
    if (c.user_id.toString() !== req.user._id) {
      return res.status(403).send("You can only delete your own comment");
    }

    photo.comments.pull(req.params.comment_id);
    await photo.save();
    res.json({ message: "Comment deleted" });
  } catch (err) {
    res.status(400).send("Error deleting comment");
  }
});

module.exports = router;
