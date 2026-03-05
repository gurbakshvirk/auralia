const express = require("express");
const { register, login } = require("../controllers/authController");
const { forgotPassword, resetPassword } = require("../controllers/passwordController");
const passport = require("passport");
const jwt = require("jsonwebtoken");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password/:token", resetPassword);

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/" }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.redirect(`${process.env.FRONTEND_URL}/google-success?token=${token}`);
  }
);

module.exports = router;
