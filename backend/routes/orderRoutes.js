const express = require("express");
const router = express.Router();

const { auth, verifyAdminOrSuperAdmin } = require("../middleware/authMiddleware");

const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Order = require("../models/Order");


router.post("/buynow", auth, async (req, res) => {
  try {
    const { productId, quantity, addressInfo, paymentMethod } = req.body;

    if (!productId || !quantity || !addressInfo?.fullName || !paymentMethod) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.stock < quantity) {
      return res
        .status(400)
        .json({ message: `Only ${product.stock} items left in stock` });
    }

    const price = product.price;
    const total = price * quantity;

    const order = await Order.create({
      user: req.user.id,
      customerName: addressInfo.fullName,
      orderNumber: `ORD-${Date.now()}`,

      items: [
        {
          product: product._id,
          quantity,
          price,
          total,
        },
      ],

      pricing: {
        subtotal: total,
        tax: 0,
        shipping: 0,
        discount: 0,
        grandTotal: total,
      },

      shippingAddress: {
        fullName: addressInfo.fullName,
        phone: addressInfo.phone,
        addressLine1: addressInfo.address,
        city: addressInfo.city,
        state: addressInfo.state,
        zipCode: addressInfo.pincode,
      },

      payment: {
        method: paymentMethod,
        status: "Pending",
      },
    });

    product.stock -= quantity;
    await product.save();

    res.json({ success: true, order });
  } catch (err) {
    console.error("Buy Now Error:", err);
    res.status(500).json({ message: err.message });
  }
});


router.post("/cart", auth, async (req, res) => {
  try {
    const { addressInfo, paymentMethod } = req.body;

    if (!addressInfo?.fullName || !paymentMethod) {
      return res.status(400).json({ message: "Missing checkout info" });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.product"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let subtotal = 0;
    const validItems = [];
    const removed = [];

    for (let item of cart.items) {
      if (!item.product) {
        removed.push("A product was removed from store");
        continue;
      }

      if (item.product.stock < item.quantity) {
        removed.push(
          `${item.product.name} (only ${item.product.stock} left)`
        );
        continue;
      }

      const price = item.product.price;
      const total = price * item.quantity;
      subtotal += total;

      validItems.push({
        product: item.product._id,
        quantity: item.quantity,
        price,
        total,
      });
    }

    if (validItems.length === 0) {
      return res.status(400).json({
        message: "Some products are unavailable",
        removed,
      });
    }

    const order = await Order.create({
      user: req.user.id,
      customerName: addressInfo.fullName,
      orderNumber: `ORD-${Date.now()}`,

      items: validItems,

      pricing: {
        subtotal,
        tax: 0,
        shipping: 0,
        discount: 0,
        grandTotal: subtotal,
      },

      shippingAddress: {
        fullName: addressInfo.fullName,
        phone: addressInfo.phone,
        addressLine1: addressInfo.address,
        city: addressInfo.city,
        state: addressInfo.state,
        zipCode: addressInfo.pincode,
      },

      payment: {
        method: paymentMethod,
        status: "Pending",
      },
    });

    for (let item of validItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    cart.items = cart.items.filter(i => i.product);
    await cart.save();

    res.json({
      success: true,
      order,
      removed,
    });

  } catch (err) {
    console.error("Cart Checkout Error:", err);
    res.status(500).json({ message: err.message });
  }
});


router.get("/myorders", auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("items.product", "name images")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (err) {
    console.error("Get Orders Error:", err);
    res.status(500).json({ message: err.message });
  }
});

router.put("/cancel/:id", auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (
  order.status === "Cancelled" ||
  order.deliveryStatus === "Shipped" ||
  order.deliveryStatus === "Out for Delivery" ||
  order.deliveryStatus === "Delivered"
) {
  return res.status(400).json({
    message: "This order can no longer be cancelled",
  });
}


    // 🔥 Restore stock
    for (let item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    order.status = "Cancelled";
    order.deliveryStatus = "Cancelled";
    await order.save();

    res.json({ success: true, order });
  } catch (err) {
    console.error("Cancel Order Error:", err);
    res.status(500).json({ message: err.message });
  }
});


router.put(
  "/:id/delivery",
  verifyAdminOrSuperAdmin,
  async (req, res) => {
    try {
      const { deliveryStatus } = req.body;

      const allowedStatuses = [
        "Placed",
        "Packed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ];

      if (!allowedStatuses.includes(deliveryStatus)) {
        return res.status(400).json({ message: "Invalid delivery status" });
      }

      const order = await Order.findById(req.params.id);

      if (!order)
        return res.status(404).json({ message: "Order not found" });

      const previousStatus = order.deliveryStatus;

      
      if (
        previousStatus !== "Cancelled" &&
        deliveryStatus === "Cancelled"
      ) {
        for (const item of order.orderItems) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } }
          );
        }
      }

      order.deliveryStatus = deliveryStatus;

      await order.save();

      res.json({ success: true, order });

    } catch (err) {
      console.error("Update Delivery Status Error:", err);
      res.status(500).json({ message: err.message });
    }
  }
);


module.exports = router;
