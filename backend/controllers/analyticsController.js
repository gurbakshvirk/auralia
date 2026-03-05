const Visitor = require("../models/Visitor");

exports.getNewVisitorsToday = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const newVisitors = await Visitor.countDocuments({
      firstVisit: { $gte: start, $lte: end }
    });

    res.json({ newVisitors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
