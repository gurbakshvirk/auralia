
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Settings = require("../models/Settings");

router.get("/", async (req, res) => {
  try {
    const settings = await Settings.findOne();
    const threshold = settings?.lowStockThreshold || 5;

    const products = await Product.find()
      .populate("category", "name")
      .select("name stock category price");

    const lowStockItems = products.filter(p =>
      p.stock > 0 && p.stock <= threshold
    );

    const outOfStock = products.filter(p => p.stock === 0);

    res.json({
      threshold,
      lowStockCount: lowStockItems.length,
      lowStockItems,
      outOfStockCount: outOfStock.length,
      products   
    });

  } catch (err) {
    console.error("Stock Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
