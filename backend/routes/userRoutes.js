const express = require("express");

const checkRole = require("../middleware/roleMiddleware");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const { auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.put("/role/:id", auth, checkRole("superadmin"), async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    res.json(user);
  } catch (error) {
    res.status(500).json(error);
  }
});


router.get("/", auth, checkRole("superadmin", "admin", "manager"), async (req, res) => {
    try {
        let users;
        if (req.user.role === "superadmin") {
            users = await User.find();
        } else if (req.user.role === "manager" || req.user.role === "admin") {
            users = await User.find({ role: { $ne: "superadmin" } });
        } else {
            return res.status(403).json({ message: "Not authorized" });
        }
        res.json(users);
    } catch (err) {
        res.status(500).json(err);
    }
});


router.post("/", auth, checkRole("superadmin"), async (req, res) => {
  try {
    const { name, email, role, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, role, password: hashedPassword, });
    res.json(newUser);
  } catch (err) {
    res.status(500).json(err);
  }
});



router.delete("/:id", auth, checkRole("superadmin"), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json(err);
  }
});




router.put("/password/:id", auth, async (req, res) => {
  try {
    const { password } = req.body;
    const userToUpdate = await User.findById(req.params.id);

    if (!userToUpdate) {
      return res.status(404).json({ message: "User not found" });
    }


    if ((req.user.role === "admin" || req.user.role === "manager")
      && userToUpdate.role !== "user") {
      return res
        .status(403)
        .json({ message: "Admins and Managers can only change normal users' passwords" });
    }


    const hashedPassword = await bcrypt.hash(password, 10);
    userToUpdate.password = hashedPassword;

    await userToUpdate.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching user details" });
  }
});


router.put("/save-address", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.addressInfo = req.body;
    await user.save();

    res.json({
      success: true,
      message: "Address updated successfully",
      addressInfo: user.addressInfo,
    });
  } catch (err) {
    console.error("SAVE ADDRESS ERROR:", err);
    res.status(500).json({ message: "Server error while saving address" });
  }
});



module.exports = router;
