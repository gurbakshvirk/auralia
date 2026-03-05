const express = require("express");
const router = express.Router();
const Visitor = require("../models/Visitor");

router.get("/visitors-today", async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const count = await Visitor.countDocuments({ date: { $gte: startOfDay } });
    res.json({ visitorsToday: count });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
