const mongoose = require("mongoose");

const promoSliderSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("PromoSlider", promoSliderSchema);
