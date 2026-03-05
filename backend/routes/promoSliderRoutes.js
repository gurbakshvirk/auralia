const express = require("express");
const router = express.Router();

const {
  getPromoTexts,
  createPromoText,
  deletePromoText
} = require("../controllers/promoSliderController");

router.get("/", getPromoTexts);
router.post("/", createPromoText);
router.delete("/:id", deletePromoText);

module.exports = router;
