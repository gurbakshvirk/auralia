const express = require("express");
const router = express.Router();
const { createSlide, updateSlide, deleteSlide, getSlides } = require("../controllers/slideController");
const { auth, verifySuperAdmin } = require("../middleware/authMiddleware");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

router.post("/", auth, verifySuperAdmin, upload.single("image"), createSlide);
router.put("/:id", auth, verifySuperAdmin, upload.single("image"), updateSlide);
router.delete("/:id", auth, verifySuperAdmin, deleteSlide);

router.get("/", getSlides);

module.exports = router;
