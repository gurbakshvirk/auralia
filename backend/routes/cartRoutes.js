const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { auth } = require("../middleware/authMiddleware");


const router = express.Router();
  router.get("/", auth, async (req, res) => {

  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate("items.product");

    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error loading cart" });
  }
});
  router.post("/add", auth, async (req, res) => {

  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const index = cart.items.findIndex(
      (i) => i.product.toString() === productId
    );

    if (index > -1) {
      cart.items[index].quantity += 1;
    } else {
      cart.items.push({
        product: productId,
        quantity: 1,
        priceAtTime: product.price,
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item added to cart",
      cart,
    });

  } catch (error) {
    console.error("Add to cart error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error adding to cart",
    });
  }
});


  router.put("/update", auth, async (req, res) => {

  try {
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });

    const item = cart.items.find((i) => i.product.toString() === productId);

    if (!item)
      return res.status(404).json({ message: "Item not in cart" });

    item.quantity = quantity;

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error updating cart" });
  }
});

  router.delete("/remove/:id", auth, async (req, res) => {

  try {
    const productId = req.params.id;

    const cart = await Cart.findOne({ user: req.user.id });

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error removing item" });
  }
});



  router.delete("/clear", auth, async (req, res) => {

  try {
    const cart = await Cart.findOne({ user: req.user.id });

    cart.items = [];
    await cart.save();

    res.json({ message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ message: "Error clearing cart" });
  }
});


module.exports = router;
