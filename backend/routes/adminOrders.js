const express = require("express");
const router = express.Router();
const checkRole = require("../middleware/roleMiddleware");
const Order = require("../models/Order");
const { auth } = require("../middleware/authMiddleware");

router.get("/", auth, checkRole("admin", "manager", "superadmin"), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name price images")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/status/:id", auth, checkRole("admin", "manager", "superadmin"), async (req, res) => {
  try {
    const { deliveryStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.deliveryStatus = deliveryStatus;
    if (deliveryStatus === "Delivered") order.status = "Completed";

    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;


