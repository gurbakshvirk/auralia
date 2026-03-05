const Slide = require("../models/Slide");

const createSlide = async (req, res) => {
  try {
    const { title } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    if (!imageUrl) return res.status(400).json({ message: "Image is required" });

    const newSlide = new Slide({ title, imageUrl });
    await newSlide.save();
    res.status(201).json(newSlide);
  } catch (err) {
    console.error("Create Slide Error:", err);
    res.status(500).json({ message: err.message });
  }
};

const updateSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const slide = await Slide.findById(id);
    if (!slide) return res.status(404).json({ message: "Slide not found" });

    slide.title = title || slide.title;
    if (imageUrl) slide.imageUrl = imageUrl;

    await slide.save();
    res.json(slide);
  } catch (err) {
    console.error("Update Slide Error:", err);
    res.status(500).json({ message: err.message });
  }
};

const deleteSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const slide = await Slide.findByIdAndDelete(id);
    if (!slide) return res.status(404).json({ message: "Slide not found" });
    res.json({ message: "Slide deleted" });
  } catch (err) {
    console.error("Delete Slide Error:", err);
    res.status(500).json({ message: err.message });
  }
};

const getSlides = async (req, res) => {
  try {
    const slides = await Slide.find().sort({ createdAt: -1 });
    res.json(slides);
  } catch (err) {
    console.error("Get Slides Error:", err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createSlide, updateSlide, deleteSlide, getSlides };
