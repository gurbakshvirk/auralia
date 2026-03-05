const express = require("express");
const Visitor = require("../models/Visitor");

const router = express.Router();


router.get("/visitors/today", async (req, res) => {
  try {
    const today = new Date().toLocaleDateString('en-CA'); 


    const count = await Visitor.countDocuments({ date: today });

    res.json({ visitorsToday: count });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});




router.get("/visitors/list/today", async (req, res) => {
  try {
    const today = new Date().toLocaleDateString('en-CA'); 

    const visitors = await Visitor
      .find({ date: today })
      .sort({ createdAt: -1 });

    const totalVisits = visitors.length;

    const uniqueVisitors = new Set(visitors.map(v => v.ip)).size;

    const countriesMap = {};
    visitors.forEach(v => {
      const c = v.country || "Unknown";
      countriesMap[c] = (countriesMap[c] || 0) + 1;
    });
    const countries = Object.keys(countriesMap).map(key => ({
      _id: key,
      count: countriesMap[key]
    }));

    res.json({
      totalVisits,
      uniqueVisitors,
      countries,
      recent: visitors.slice(0, 10) 
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});





router.get("/visitors/returning", async (req, res) => {
  try {
    const revisits = await Visitor.aggregate([
      { $group: { _id: "$ip", visits: { $sum: 1 } } },
      { $match: { visits: { $gt: 1 } } },
      { $count: "returningVisitors" }
    ]);

    res.json({
      returningVisitors: revisits[0]?.returningVisitors || 0
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});



router.get("/visitors/returning/list", async (req, res) => {
  try {
    const visitors = await Visitor.aggregate([
      {
        $group: {
          _id: "$ip",
          visits: { $sum: 1 },
          firstVisit: { $min: "$createdAt" },
          lastVisit: { $max: "$createdAt" },
          country: { $first: "$country" },
          city: { $first: "$city" },
          region: { $first: "$region" }
        }
      },
      { $match: { visits: { $gt: 1 } } },
      { $sort: { lastVisit: -1 } }
    ]);

    res.json(visitors);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});




const { getNewVisitorsToday } = require("../controllers/analyticsController");

router.get("/visitors/new/today", getNewVisitorsToday);

module.exports = router;





module.exports = router;

