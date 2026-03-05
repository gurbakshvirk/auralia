const express = require("express");
const Review = require("../models/Review");
const { auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !rating) {
      return res.status(400).json({ message: "Product & rating required" });
    }

    const review = await Review.create({
      user: req.user.id,
      product: productId,
      rating,
      comment,
      isApproved: false,
    });

    res.status(201).json(review);
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ message: "Server error" });
  }
});





router.get("/product/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId, status: "approved" })
      .populate("user", "name");
    res.json({ success: true, reviews });
  } catch (err) {
    console.error("Fetch product reviews error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name");

    res.json(reviews);
  } catch (err) {
    console.error("Fetch reviews error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/approve", async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    review.status =
      review.status === "approved" ? "pending" : "approved";

    await review.save();

    res.json({
      success: true,
      status: review.status,
    });
  } catch (err) {
    console.error("Approve review error:", err);
    res.status(500).json({ message: "Server error" });
  }
});



router.get("/new/count", async (req, res) => {
  try {
    const count = await Review.countDocuments({ isRead: false });
    res.json({ newReviews: count });
  } catch (err) {
    console.error("Unread review count error:", err);
    res.status(500).json({ message: "Server error" });
  }
});





router.put("/mark-read", async (req, res) => {
  try {
    await Review.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
