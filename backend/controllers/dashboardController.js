const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Visitor = require("../models/Visitor");
exports.getDashboardStats = async (req, res) => {
  try {
    const pendingOrders = await Order.countDocuments({ status: "Pending" });
    const completedOrders = await Order.countDocuments({ status: "Completed" });
    const totalOrders = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([
      { $match: { status: "Completed" } },
      { $group: { _id: null, total: { $sum: "$pricing.grandTotal" } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;
    const lowStock = await Product.countDocuments({ quantity: { $lte: 5 } });
    const activeUsers = await User.countDocuments();
const revisitorsAgg = await Visitor.aggregate([
  { $group: { _id: "$ip", visits: { $sum: 1 } } },
  { $match: { visits: { $gt: 1 } } },
  { $count: "count" }
]);

const returningVisitors = revisitorsAgg[0]?.count || 0;
    const today = new Date().toISOString().slice(0, 10);

    const visitorsToday = await Visitor.countDocuments({ date: today });

    res.json({
      pendingOrders,
      completedOrders,
      totalOrders,
      totalRevenue,
      visitorsToday,
      lowStock,
      activeUsers,
       returningVisitors
    });
  } catch (err) {
    console.error("Dashboard Stats Error:", err);
    res.status(500).json({ error: "Server error fetching dashboard stats" });
  }
};
