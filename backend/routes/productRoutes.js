const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const slugify = require("slugify");
const Product = require("../models/Product");
const Category = require("../models/Category");
const router = express.Router();
const mongoose = require("mongoose");













const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith("image")) {
      return cb(new Error("Only images allowed"));
    }
    cb(null, true);
  },
});

const makeUniqueSlug = async (base) => {
  let slug = slugify(base, { lower: true, strict: true });
  let exists = await Product.findOne({ slug });
  let i = 1;
  while (exists) {
    const candidate = `${slug}-${i}`;
    exists = await Product.findOne({ slug: candidate });
    if (!exists) slug = candidate;
    i++;
  }
  return slug;
};

router.post("/", upload.array("images", 8), async (req, res) => {
  try {
    const { name, price, description, category, stock = 0, status = true } =
      req.body;

    if (!name || !price || !category)
      return res
        .status(400)
        .json({ error: "name, price, category required" });

    const cat = await Category.findById(category);
    if (!cat) return res.status(404).json({ error: "Category not found" });

    const images = (req.files || []).map((f) => f.path); // CLOUD URLS

    const slug = await makeUniqueSlug(name);

    const p = new Product({
      name,
      slug,
      price,
      description,
      category,
      images,
      stock,
      status,
    });

    await p.save();
    res.json({ success: true, product: p });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      search = "",
      category,
      sort,
      minPrice,
      maxPrice,
      showHidden,
    } = req.query;

    const q = {};

    if (search) {
      const regex = new RegExp(search, "i");

      const matchedCategories = await Category.find({
        name: regex,
      }).select("_id");

      q.$or = [
        { name: regex },
        { category: { $in: matchedCategories } },
      ];
    }

    if (category) q.category = category;

    if (minPrice || maxPrice) {
      q.price = {};
      if (minPrice) q.price.$gte = Number(minPrice);
      if (maxPrice) q.price.$lte = Number(maxPrice);
    }

    if (!showHidden) q.status = true;

    let sortQuery = { createdAt: -1 };
    if (sort === "price_low_high") sortQuery = { price: 1 };
    if (sort === "price_high_low") sortQuery = { price: -1 };
    if (sort === "newest") sortQuery = { createdAt: -1 };

    const total = await Product.countDocuments(q);

    const products = await Product.find(q)
      .populate("category", "name")
      .sort(sortQuery)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      products,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/low-stock", async (req, res) => {
  try {
    const data = await Product.find({ stock: { $lt: 5 } });
    res.json(data);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/category/:slug", async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) return res.json([]);

    const products = await Product.find({
      category: category._id,
      status: true,
    }).populate("category", "name");

    res.json(products);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/suggestions", async (req, res) => {
  try {
    let { q = "" } = req.query;

    q = q.trim();
    if (!q) return res.json([]);

    const regex = new RegExp(q, "i");

    const matchedCategories = await Category.find({
      name: regex
    }).select("_id");

    const products = await Product.find({
      status: true,
      $or: [
        { name: regex },
        { category: { $in: matchedCategories } }
      ]
    })
      .select("name slug images price")
      .limit(10);

    res.json(products);
  } catch (err) {
    console.error("Suggestion error:", err);
    res.status(500).json({ error: err.message });
  }
});



router.get("/:idOrSlug", async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    let product;

    if (mongoose.Types.ObjectId.isValid(idOrSlug))
      product = await Product.findById(idOrSlug).populate(
        "category",
        "name"
      );
    else
      product = await Product.findOne({ slug: idOrSlug }).populate(
        "category",
        "name"
      );

    if (!product) return res.status(404).json({ message: "Not found" });

    res.json(product);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", upload.array("images", 8), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      price,
      description,
      category,
      stock,
      removedImages = [],
      status,
    } = req.body;

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    if (category) {
      const cat = await Category.findById(category);
      if (!cat) return res.status(404).json({ error: "Category not found" });
      product.category = category;
    }

    if (name && name !== product.name) {
      product.name = name;
      product.slug = await makeUniqueSlug(name);
    }

    if (price !== undefined) product.price = price;
    if (description !== undefined) product.description = description;
    if (stock !== undefined) product.stock = stock;
    if (status !== undefined)
      product.status = status === "true" || status === true;

    const removed = Array.isArray(removedImages)
      ? removedImages
      : JSON.parse(removedImages || "[]");

    if (removed.length)
      product.images = product.images.filter((img) => !removed.includes(img));

    const added = (req.files || []).map((f) => f.path);
    product.images = product.images.concat(added);

    await product.save();

    const populated = await Product.findById(product._id).populate(
      "category",
      "name"
    );

    res.json({ success: true, product: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: "Not found" });

    res.json({ success: true, message: "Deleted" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ error: "Product not found" });

    product.status = status === true || status === "true";
    await product.save();

    res.json({ success: true, product });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
