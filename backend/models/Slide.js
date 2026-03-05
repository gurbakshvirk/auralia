const mongoose = require("mongoose");

const slideSchema = new mongoose.Schema({
  title: { type: String, required: true },
  imageUrl: { type: String, required: true },
  link: { type: String, default: "" },
  type: { type: String, enum: ["banner","slide","offer"], default: "banner" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Slide", slideSchema);
