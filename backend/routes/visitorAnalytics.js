const router = require("express").Router();
const Visitor = require("../models/Visitor");

router.get("/today", async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const totalVisits = await Visitor.countDocuments({ date: today });

  const uniqueIPs = await Visitor.distinct("ip", { date: today });

  const countries = await Visitor.aggregate([
    { $match: { date: today }},
    { $group: { _id: "$country", count: { $sum: 1 }}},
    { $sort: { count: -1 }}
  ]);

  const recent = await Visitor.find({ date: today })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    totalVisits,
    uniqueVisitors: uniqueIPs.length,
    countries,
    recent
  });
});

module.exports = router;
