const express = require("express");
const Settings = require("../models/Settings");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Error loading settings" });
  }
});

router.put("/", async (req, res) => {
  try {
    const { lowStockThreshold } = req.body;

    const settings = await Settings.findOneAndUpdate(
      {},
      { lowStockThreshold },
      { new: true, upsert: true }
    );

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Error saving settings" });
  }
});

module.exports = router;
