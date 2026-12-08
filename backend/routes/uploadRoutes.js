const express = require("express");

const { uploadImage } = require("../controllers/uploadController");
const upload = require("../middleware/uploadMiddleware");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

router.post(
  "/image",
  protect,
  admin,
  upload.single("image"),
  uploadImage
);

module.exports = router;