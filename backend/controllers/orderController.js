const Order = require("../models/Order");
const Product = require("../models/Product");


exports.getOrderStats = async (req, res) => {
  try {
    const pending = await Order.countDocuments({ status: "Pending" });
    const completed = await Order.countDocuments({ status: "Completed" });
    const total = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([
      { $match: { status: "Completed" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const revenue = revenueAgg[0]?.total || 0;

    res.json({ pending, completed, total, revenue });
  } catch (err) {
    console.error("Error fetching order stats:", err);
    res.status(500).json({ error: "Server Error" });
  }
};


exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("items.product", "name price images");

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
};


exports.createOrder = async (req, res) => {
  try {
    const { items, totalAmount, address } = req.body;

    for (let item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Only ${product.stock} left for ${product.name}`,
        });
      }
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      totalAmount,
      address,
      status: "Pending",
    });

    for (let item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json(order);

  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};


exports.buyNowOrder = async (req, res) => {
  try {
    const { productId, quantity, totalAmount, address } = req.body;

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        message: `Only ${product.stock} items left`,
      });
    }

    const order = await Order.create({
      user: req.user.id,
      items: [
        {
          product: productId,
          quantity,
          price: product.price,
        },
      ],
      totalAmount,
      address,
      status: "Pending",
    });

    product.stock -= quantity;
    await product.save();

    res.status(201).json(order);

  } catch (err) {
    console.error("Buy Now error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};
