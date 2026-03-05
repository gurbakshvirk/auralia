const PromoSlider = require("../models/PromoSlider");

exports.getPromoTexts = async (req, res) => {
  try {
    const texts = await PromoSlider.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(texts);
  } catch (err) {
    res.status(500).json({ message: "Failed to load promo text" });
  }
};

exports.createPromoText = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Text is required" });
    }

    const newText = await PromoSlider.create({ text });
    res.status(201).json(newText);
  } catch (err) {
    res.status(500).json({ message: "Failed to create promo text" });
  }
};

exports.deletePromoText = async (req, res) => {
  try {
    await PromoSlider.findByIdAndDelete(req.params.id);
    res.json({ message: "Promo text deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
};
