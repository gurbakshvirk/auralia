const express = require("express");
const Wishlist = require("../models/wishlist");
const { auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "Unauthorized" });
    console.log("Wishlist route user:", req.user);


    let wishlist = await Wishlist.findOne({ user: req.user.id }).populate("products");

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, products: [] });
    }

    res.json({ success: true, products: wishlist.products });
  } catch (err) {
    console.error("Wishlist GET error:", err);
    res.status(500).json({ error: "Server error" });
  }
});


router.post("/add", auth, async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "Unauthorized" });
    console.log("Wishlist route user:", req.user);


    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "productId is required" });

    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user.id, products: [productId] });
    } else if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
    }

    await wishlist.save();

    const updatedWishlist = await Wishlist.findOne({ user: req.user.id }).populate("products");

    res.json({ success: true, products: updatedWishlist.products });
  } catch (err) {
    console.error("Wishlist ADD error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/remove", auth, async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "Unauthorized" });
    console.log("Wishlist route user:", req.user);


    const { productId } = req.body;

    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) return res.status(404).json({ message: "Wishlist not found" });

    wishlist.products = wishlist.products.filter(p => p.toString() !== productId);
    await wishlist.save();

    const updatedWishlist = await Wishlist.findOne({ user: req.user.id }).populate("products");

    res.json({ success: true, products: updatedWishlist.products });
  } catch (err) {
    console.error("Wishlist REMOVE error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
