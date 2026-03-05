
const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema({
  lowStockThreshold: {
    type: Number,
    default: 5,
  },
}, { timestamps: true });

module.exports = mongoose.model("Settings", SettingsSchema);
