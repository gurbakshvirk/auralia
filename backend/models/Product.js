const mongoose = require("mongoose");
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: {
    type: String, unique: true,
    index: true
  },
  price: { type: Number, required: true },
  description: String,
  ratings: {
    type: Number,
    default: 0,
  },

  numOfReviews: {
    type: Number,
    default: 0,
  },

  status: {
    type: Boolean,
    default: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true
  },
  stock: { type: Number, default: 0 },
  images: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);


